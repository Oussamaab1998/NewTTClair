package com.newttclair.speech

// «Dis ta ligne» (docs/VOICE_PLAN.md): Android's SpeechRecognizer in French,
// doing what the iOS module does (ios/NewTTClair/SpeechLine/RCTSpeechLine.mm).
// - On the device only, when asked: the on-device recognizer (Android 12+); on
//   Android 13+ only once its French is installed. Otherwise availability says
//   so and the mic does not show.
// - The exercise's words bias the recognizer (Android 13+).
// - It listens until «J'ai fini», through the pauses of a student who thinks.
//   Android stops after a short silence: on Android 13+ a segmented session
//   goes on across pauses; else, and when a recognizer ignores it, it listens
//   again and keeps the words before. At most a minute, like iOS.
// - Nothing is recorded: only the words come back to JS.
// The microphone permission is asked from JS (PermissionsAndroid).
// JS spec: src/native/NativeSpeechLine.ts.

import android.Manifest
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager
import android.media.AudioFormat
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.os.ParcelFileDescriptor
import android.os.SystemClock
import android.speech.ModelDownloadListener
import android.speech.RecognitionListener
import android.speech.RecognitionSupport
import android.speech.RecognitionSupportCallback
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.util.Log
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReadableMap
import com.facebook.react.bridge.UiThreadUtil
import com.newttclair.specs.NativeSpeechLineSpec
import java.io.File
import java.io.IOException
import java.io.RandomAccessFile

class SpeechLineModule(private val context: ReactApplicationContext) :
  NativeSpeechLineSpec(context) {

  // Everything below runs on the main thread (SpeechRecognizer requires it).
  private val main = Handler(Looper.getMainLooper())
  private val debuggable = (context.applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE) != 0

  private var recognizer: SpeechRecognizer? = null
  private var intent: Intent? = null
  private var onDevice = true

  /** Each listening has its own number: callbacks of an older one are dropped. */
  @Volatile private var session = 0
  @Volatile private var ended = true
  /** He tapped «J'ai fini» (or the minute is over): the next result is the last. */
  private var stopping = false
  /** A startListening is running (between two, a stop ends at once). */
  private var listening = false
  /** `onReady` went to JS for this listening (once: a listen-again does not repeat it). */
  private var readySent = false
  private var restarts = 0
  private var lastLevel = 0L

  /** The words of the utterances before a pause; the current one's partial words. */
  private var kept = ""
  private var current = ""
  /** The last utterance's other readings, and what was kept before it. */
  private var lastAlternatives: List<String> = emptyList()
  private var keptBefore = ""

  private val minuteOver = Runnable { endListening() }

  override fun getName() = NAME

  // ---------------------------------------------------------------------------
  // Availability and permission.

  override fun availability(locale: String, promise: Promise) {
    UiThreadUtil.runOnUiThread {
      val server = SpeechRecognizer.isRecognitionAvailable(context)
      debugLog("availability: server=$server onDeviceRecognizer=${onDeviceRecognizer()} sdk=${Build.VERSION.SDK_INT}")
      if (!onDeviceRecognizer()) {
        promise.resolve(availabilityMap(server, false, false))
      } else if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
        // Android 12 cannot say which languages are installed: a listening
        // without French reports no_on_device.
        promise.resolve(availabilityMap(true, true, false))
      } else {
        languageSupport(locale) { installed, downloadable ->
          promise.resolve(availabilityMap(true, installed, downloadable))
        }
      }
    }
  }

  private fun onDeviceRecognizer(): Boolean =
    Build.VERSION.SDK_INT >= Build.VERSION_CODES.S &&
      SpeechRecognizer.isOnDeviceRecognitionAvailable(context)

  private fun availabilityMap(available: Boolean, onDevice: Boolean, downloadable: Boolean) =
    Arguments.createMap().apply {
      putBoolean("available", available || onDevice)
      putBoolean("onDevice", onDevice)
      putBoolean("downloadable", downloadable)
    }

  /**
   * Android 13+: is this language installed for the on-device recognizer, and
   * if not, can the phone download it?
   */
  private fun languageSupport(locale: String, done: (installed: Boolean, downloadable: Boolean) -> Unit) {
    if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
      done(true, false)
      return
    }
    val checker = SpeechRecognizer.createOnDeviceSpeechRecognizer(context)
    var answered = false
    fun answer(installed: Boolean, downloadable: Boolean) {
      if (!answered) {
        answered = true
        checker.destroy()
        done(installed, downloadable)
      }
    }
    // A recognizer that never answers: let the listening report it.
    main.postDelayed({ answer(true, false) }, SUPPORT_CHECK_MS)
    checker.checkRecognitionSupport(
      baseIntent(locale),
      context.mainExecutor,
      object : RecognitionSupportCallback {
        override fun onSupportResult(support: RecognitionSupport) {
          debugLog(
            "support: installed=${support.installedOnDeviceLanguages} " +
              "pending=${support.pendingOnDeviceLanguages} " +
              "supported=${support.supportedOnDeviceLanguages} online=${support.onlineLanguages}",
          )
          val installed = support.installedOnDeviceLanguages.any { sameLanguage(it, locale) }
          val downloadable =
            (support.supportedOnDeviceLanguages + support.pendingOnDeviceLanguages).any {
              sameLanguage(it, locale)
            }
          answer(installed, !installed && downloadable)
        }

        override fun onError(error: Int) {
          debugLog("support check error $error")
          answer(true, false)
        }
      },
    )
  }

  // ---------------------------------------------------------------------------
  // The language download (the mic offers it when French is not installed).

  /** Kept while a download runs: destroying it may stop the news. */
  private var downloader: SpeechRecognizer? = null

  override fun downloadLanguage(locale: String, promise: Promise) {
    UiThreadUtil.runOnUiThread {
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU || !onDeviceRecognizer()) {
        promise.resolve("unsupported")
        return@runOnUiThread
      }
      downloader?.destroy()
      val r = SpeechRecognizer.createOnDeviceSpeechRecognizer(context)
      downloader = r
      var answered = false
      fun answer(result: String) {
        if (!answered) {
          answered = true
          debugLog("download: $result")
          if (downloader === r) {
            downloader = null
          }
          r.destroy()
          promise.resolve(result)
        }
      }
      try {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) {
          r.triggerModelDownload(
            baseIntent(locale),
            context.mainExecutor,
            object : ModelDownloadListener {
              override fun onProgress(completedPercent: Int) {
                emitOnDownload(completedPercent.toDouble().coerceIn(0.0, 100.0))
              }

              override fun onSuccess() = answer("done")

              override fun onScheduled() = answer("scheduled")

              override fun onError(error: Int) {
                debugLog("download error $error")
                answer("failed")
              }
            },
          )
        } else {
          // Android 13: no news of the download after it starts.
          r.triggerModelDownload(baseIntent(locale))
          answer("started")
        }
      } catch (e: RuntimeException) {
        debugLog("download threw ${e.message}")
        answer("failed")
      }
    }
  }

  // Android asks from JS (PermissionsAndroid); this only reports it.
  override fun requestPermission(promise: Promise) {
    promise.resolve(if (micAllowed()) "granted" else "denied")
  }

  private fun micAllowed() =
    context.checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED

  // ---------------------------------------------------------------------------
  // Listening.

  override fun start(options: ReadableMap) {
    val locale = options.getString("locale") ?: "fr-FR"
    val onDeviceOnly = options.getBoolean("onDeviceOnly")
    val file = options.getString("audioFile") ?: ""
    val hints = ArrayList<String>()
    options.getArray("hints")?.let { arr ->
      for (i in 0 until arr.size()) {
        arr.getString(i)?.let { hints.add(it) }
      }
    }
    UiThreadUtil.runOnUiThread {
      teardown()
      session += 1
      ended = false
      stopping = false
      restarts = 0
      readySent = false
      lastLevel = 0L
      kept = ""
      current = ""
      lastAlternatives = emptyList()
      keptBefore = ""
      startedAt = SystemClock.uptimeMillis()
      val recording = recordingFor(file)
      when {
        recording != null && Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU ->
          fail("not_available", "Audio files need Android 13+.")
        recording != null && recording.pcm == null ->
          fail("not_available", "Not a 16-bit PCM WAV file: ${recording.file}")
        recording == null && !micAllowed() -> fail("no_permission", "The microphone is not allowed.")
        onDeviceOnly && !onDeviceRecognizer() ->
          fail("no_on_device", "This phone cannot recognize speech on the device.")
        !onDeviceOnly && !SpeechRecognizer.isRecognitionAvailable(context) && !onDeviceRecognizer() ->
          fail("not_available", "No speech recognizer on this phone.")
        else -> {
          onDevice = onDeviceOnly && onDeviceRecognizer()
          intent =
            listenIntent(locale, hints, onDeviceOnly).apply {
              recording?.let { putRecording(this, it) }
            }
          fromFile = recording != null
          main.postDelayed(minuteOver, MAX_LISTEN_MS)
          listen()
        }
      }
    }
  }

  private fun baseIntent(locale: String) =
    Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
      putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
      putExtra(RecognizerIntent.EXTRA_LANGUAGE, locale)
      putExtra(RecognizerIntent.EXTRA_CALLING_PACKAGE, context.packageName)
    }

  private fun listenIntent(locale: String, hints: ArrayList<String>, onDeviceOnly: Boolean) =
    baseIntent(locale).apply {
      putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
      putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, MAX_TRANSCRIPTS)
      if (onDeviceOnly) {
        putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, true)
      }
      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
        putStringArrayListExtra(RecognizerIntent.EXTRA_BIASING_STRINGS, hints)
        putExtra(RecognizerIntent.EXTRA_MASK_OFFENSIVE_WORDS, true)
        // One session across pauses, until stopListening (or the minute).
        putExtra(
          RecognizerIntent.EXTRA_SEGMENTED_SESSION,
          RecognizerIntent.EXTRA_SPEECH_INPUT_MINIMUM_LENGTH_MILLIS,
        )
        // An Int: Google's recognizer ignores a Long here, and with it the
        // segmented session (seen in its log on the emulator, 2026-11-22).
        putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_MINIMUM_LENGTH_MILLIS, MAX_LISTEN_MS.toInt())
      } else {
        // Older recognizers may honour a longer pause before they stop.
        putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_COMPLETE_SILENCE_LENGTH_MILLIS, PAUSE_MS.toInt())
        putExtra(RecognizerIntent.EXTRA_SPEECH_INPUT_POSSIBLY_COMPLETE_SILENCE_LENGTH_MILLIS, PAUSE_MS.toInt())
      }
    }

  private fun listen() {
    val request = intent ?: return
    val r =
      recognizer
        ?: (if (onDevice && Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            SpeechRecognizer.createOnDeviceSpeechRecognizer(context)
          } else {
            SpeechRecognizer.createSpeechRecognizer(context)
          })
          .also {
            it.setRecognitionListener(Listener(session))
            recognizer = it
          }
    listening = true
    r.startListening(request)
  }

  /** The recognizer stopped by itself after a pause: listen again, keeping the words. */
  private fun listenAgain(recreate: Boolean = false) {
    restarts += 1
    if (restarts > MAX_RESTARTS) {
      finalResult()
      return
    }
    if (recreate) {
      recognizer?.destroy()
      recognizer = null
    }
    val id = session
    main.postDelayed({ if (id == session && !ended && !stopping) listen() }, RESTART_DELAY_MS)
  }

  override fun stop() {
    UiThreadUtil.runOnUiThread { endListening() }
  }

  /** «J'ai fini», or the minute is over: the words so far are the line. */
  private fun endListening() {
    if (ended || stopping) {
      return
    }
    debugLog("stop after ${SystemClock.uptimeMillis() - startedAt} ms")
    stopping = true
    main.removeCallbacks(minuteOver)
    if (!listening) {
      finalResult()
      return
    }
    recognizer?.stopListening()
    // A recognizer that never sends its last result: end with what came.
    val id = session
    main.postDelayed({ if (id == session) finalResult() }, STOP_GRACE_MS)
  }

  override fun cancel() {
    UiThreadUtil.runOnUiThread {
      recognizer?.cancel()
      finish()
    }
  }

  // ---------------------------------------------------------------------------
  // Results.

  private inner class Listener(private val id: Int) : RecognitionListener {
    private fun live() = id == session && !ended

    override fun onReadyForSpeech(params: Bundle?) {
      if (live()) {
        debugLog("ready after ${SystemClock.uptimeMillis() - startedAt} ms")
        // The panel says «Un instant…» until now (seconds on a cold start).
        if (!readySent) {
          readySent = true
          emitOnReady()
        }
        // A recording starts when the recognizer listens (as he would speak).
        feed?.invoke()
        feed = null
      }
    }

    override fun onBeginningOfSpeech() {}

    override fun onRmsChanged(rmsdB: Float) {
      if (live()) {
        level(rmsdB)
      }
    }

    override fun onBufferReceived(buffer: ByteArray?) {}

    override fun onEndOfSpeech() {}

    override fun onPartialResults(partialResults: Bundle?) {
      if (live()) {
        partial(texts(partialResults))
      }
    }

    override fun onResults(results: Bundle?) {
      if (live()) {
        utteranceDone(texts(results))
      }
    }

    // Android 13+ segmented session: each pause closes a segment.
    override fun onSegmentResults(segmentResults: Bundle) {
      if (live()) {
        segment(texts(segmentResults))
      }
    }

    override fun onEndOfSegmentedSession() {
      if (live()) {
        listening = false
        finalResult()
      }
    }

    override fun onError(error: Int) {
      if (live()) {
        debugLog("error $error")
        failed(error)
      }
    }

    override fun onEvent(eventType: Int, params: Bundle?) {}
  }

  private fun texts(bundle: Bundle?): List<String> =
    bundle
      ?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
      ?.map { it.trim() }
      ?.filter { it.isNotEmpty() }
      ?: emptyList()

  // RMS in dB, about -2 to 10, mapped to 0..1; at most 10 times a second
  // (cheap phones: one JS event per tick would be too many).
  private fun level(rmsdB: Float) {
    val now = SystemClock.uptimeMillis()
    if (now - lastLevel < LEVEL_EVERY_MS) {
      return
    }
    lastLevel = now
    emitOnLevel(((rmsdB + 2.0) / 12.0).coerceIn(0.0, 1.0))
  }

  private fun partial(texts: List<String>) {
    val best = texts.firstOrNull() ?: return
    current = best
    send(listOf(join(kept, best)), false)
  }

  private fun keep(texts: List<String>) {
    val best = texts.firstOrNull() ?: return
    keptBefore = kept
    kept = join(kept, best)
    lastAlternatives = texts
  }

  private fun segment(texts: List<String>) {
    keep(texts)
    current = ""
    if (kept.isNotEmpty()) {
      send(listOf(kept), false)
    }
  }

  /** An utterance ended (a pause, or the stop). */
  private fun utteranceDone(texts: List<String>) {
    listening = false
    keep(texts)
    current = ""
    // A recording is read once: no listening again after it.
    if (stopping || fromFile) {
      finalResult()
      return
    }
    if (kept.isNotEmpty()) {
      send(listOf(kept), false)
    }
    listenAgain()
  }

  private fun failed(error: Int) {
    listening = false
    when (error) {
      // Silence, or nothing understood in this stretch: he may be thinking.
      SpeechRecognizer.ERROR_NO_MATCH,
      SpeechRecognizer.ERROR_SPEECH_TIMEOUT ->
        if (stopping || fromFile) finalResult() else listenAgain()
      // Seen after a stop, and when a listening starts too soon after another.
      SpeechRecognizer.ERROR_CLIENT,
      SpeechRecognizer.ERROR_RECOGNIZER_BUSY ->
        if (stopping) finalResult() else listenAgain(recreate = true)
      SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS ->
        fail("no_permission", "The microphone is not allowed.")
      SpeechRecognizer.ERROR_LANGUAGE_NOT_SUPPORTED,
      SpeechRecognizer.ERROR_LANGUAGE_UNAVAILABLE ->
        fail("no_on_device", "French is not installed for recognition on this phone.")
      SpeechRecognizer.ERROR_AUDIO -> keepOrFail("audio", error)
      else -> keepOrFail("failed", error)
    }
  }

  /** What was heard before the error is still his line; else the error. */
  private fun keepOrFail(code: String, error: Int) {
    if (join(kept, current).isNotEmpty()) {
      finalResult()
    } else {
      fail(code, "SpeechRecognizer error $error")
    }
  }

  /** The line: the kept utterances; the other readings of the last one after it. */
  private fun finalResult() {
    if (ended) {
      return
    }
    val all = join(kept, current)
    if (all.isEmpty()) {
      fail("no_speech", "Nothing was heard.")
      return
    }
    val texts = mutableListOf(all)
    if (current.isEmpty()) {
      for (alternative in lastAlternatives.drop(1)) {
        val text = join(keptBefore, alternative)
        if (texts.size < MAX_TRANSCRIPTS && text !in texts) {
          texts.add(text)
        }
      }
    }
    // Emulator and phone checks read these with logcat (docs/VOICE_PLAN.md).
    debugLog("[voice] " + texts.joinToString(" | "))
    send(texts, true)
    finish()
  }

  /** Debug builds only: `adb logcat -s SpeechLine`. */
  private fun debugLog(message: String) {
    if (debuggable) {
      Log.d(TAG, message)
    }
  }

  private fun send(texts: List<String>, final: Boolean) {
    if (ended) {
      return
    }
    val arr = Arguments.createArray()
    texts.forEach { arr.pushString(it) }
    val map = Arguments.createMap()
    map.putArray("transcripts", arr)
    map.putBoolean("final", final)
    emitOnResult(map)
  }

  // ---------------------------------------------------------------------------
  // End.

  private fun fail(code: String, message: String) {
    if (ended) {
      return
    }
    val map = Arguments.createMap()
    map.putString("code", code)
    map.putString("message", message)
    emitOnError(map)
    finish()
  }

  private fun finish() {
    if (ended) {
      return
    }
    ended = true
    teardown()
    emitOnEnd()
  }

  private fun teardown() {
    main.removeCallbacks(minuteOver)
    recognizer?.destroy()
    recognizer = null
    listening = false
    fromFile = false
    feed = null
    source?.close()
    source = null
  }

  // ---------------------------------------------------------------------------
  // Debug builds: recorded lines instead of the microphone (emulator checks,
  // like `-devVoiceFile` on iOS). Launch with
  //   adb shell am start -n app.mathclair/com.newttclair.MainActivity -e devVoiceFile a.wav,b.wav
  // the files in the app's own folder (Android/data/app.mathclair/files/voice/),
  // 16-bit PCM WAV (`afconvert -f WAVE -d LEI16@16000 -c 1 a.aiff a.wav`).
  // Each listening reads the next one at its real speed, then stops as if he
  // tapped «J'ai fini». Android 13+ (EXTRA_AUDIO_SOURCE).

  private class Recording(val file: File, val pcm: Pcm?)

  private class Pcm(val rate: Int, val channels: Int, val offset: Long, val length: Long)

  private var fromFile = false
  private var source: ParcelFileDescriptor? = null
  /** Starts the recording's audio; run once the recognizer is ready. */
  private var feed: (() -> Unit)? = null
  private var startedAt = 0L
  private var nextRecording = 0

  /** The file JS named, or (debug builds) the next one of the launch's list. */
  private fun recordingFor(fromJs: String): Recording? {
    val name =
      fromJs.ifEmpty {
        if (!debuggable) return null
        val list = context.currentActivity?.intent?.getStringExtra(DEV_VOICE_FILE) ?: return null
        val names = list.split(',').map { it.trim() }.filter { it.isNotEmpty() }
        if (names.isEmpty()) return null
        names[nextRecording++ % names.size]
      }
    val file = if (name.startsWith("/")) File(name) else File(context.getExternalFilesDir("voice"), name)
    debugLog("recording: $file")
    return Recording(file, readWav(file))
  }

  private fun putRecording(intent: Intent, recording: Recording) {
    val pcm = recording.pcm ?: return
    val pipe = ParcelFileDescriptor.createPipe()
    source = pipe[0]
    intent.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE, pipe[0])
    intent.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_CHANNEL_COUNT, pcm.channels)
    intent.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_ENCODING, AudioFormat.ENCODING_PCM_16BIT)
    intent.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_SAMPLING_RATE, pcm.rate)
    val id = session
    feed = {
      Thread {
      try {
        ParcelFileDescriptor.AutoCloseOutputStream(pipe[1]).use { out ->
          RandomAccessFile(recording.file, "r").use { raf ->
            raf.seek(pcm.offset)
            // 100 ms at a time, at its real speed (as from a microphone).
            val chunk = ByteArray(pcm.rate * pcm.channels * 2 / 10)
            var left = pcm.length
            while (left > 0 && id == session && !ended) {
              val n = raf.read(chunk, 0, minOf(chunk.size.toLong(), left).toInt())
              if (n <= 0) {
                break
              }
              out.write(chunk, 0, n)
              left -= n
              Thread.sleep(100)
            }
          }
        }
      } catch (e: IOException) {
        debugLog("recording stopped: ${e.message}")
      } catch (e: InterruptedException) {
        Thread.currentThread().interrupt()
      }
      debugLog("recording fed")
      main.postDelayed({ if (id == session) endListening() }, RECORDING_TAIL_MS)
    }
      .start()
    }
  }

  /** The PCM data of a 16-bit WAV file, or null. */
  private fun readWav(file: File): Pcm? =
    try {
      RandomAccessFile(file, "r").use { raf ->
        fun tag(): String = ByteArray(4).also { raf.readFully(it) }.toString(Charsets.US_ASCII)
        fun le(bytes: Int): Long {
          var v = 0L
          for (i in 0 until bytes) {
            v = v or ((raf.read().toLong() and 0xff) shl (8 * i))
          }
          return v
        }
        if (tag() != "RIFF") {
          return null
        }
        le(4)
        if (tag() != "WAVE") {
          return null
        }
        var rate = 0
        var channels = 0
        var bits = 0
        var pcm = false
        while (raf.filePointer + 8 <= raf.length()) {
          val id = tag()
          val size = le(4)
          val body = raf.filePointer
          when (id) {
            "fmt " -> {
              pcm = le(2) == 1L
              channels = le(2).toInt()
              rate = le(4).toInt()
              le(4)
              le(2)
              bits = le(2).toInt()
            }
            "data" ->
              return if (pcm && bits == 16 && rate > 0 && channels > 0) {
                Pcm(rate, channels, body, minOf(size, raf.length() - body))
              } else {
                null
              }
          }
          raf.seek(body + size + (size and 1L))
        }
        null
      }
    } catch (e: IOException) {
      null
    }

  override fun invalidate() {
    UiThreadUtil.runOnUiThread {
      ended = true
      session += 1
      teardown()
      downloader?.destroy()
      downloader = null
    }
    super.invalidate()
  }

  companion object {
    const val NAME = "SpeechLine"
    private const val TAG = "SpeechLine"
    private const val MAX_TRANSCRIPTS = 3
    /** Like iOS: one listening lasts at most a minute. */
    private const val MAX_LISTEN_MS = 60_000L
    private const val PAUSE_MS = 2_500L
    private const val RESTART_DELAY_MS = 120L
    private const val MAX_RESTARTS = 40
    private const val STOP_GRACE_MS = 3_000L
    private const val SUPPORT_CHECK_MS = 3_000L
    private const val LEVEL_EVERY_MS = 100L
    /** After a recording ends, the time before the stop (he taps «J'ai fini»). */
    private const val RECORDING_TAIL_MS = 1_200L
    private const val DEV_VOICE_FILE = "devVoiceFile"

    /** «fr-FR» matches any French the recognizer has («fr», «fr-CA»…). */
    private fun sameLanguage(tag: String, locale: String) =
      tag.substringBefore('-').equals(locale.substringBefore('-'), ignoreCase = true)

    /** The words before a pause, then the next ones; never the same words twice. */
    private fun join(before: String, after: String): String =
      when {
        before.isEmpty() -> after
        after.isEmpty() -> before
        after.startsWith(before, ignoreCase = true) -> after
        else -> "$before $after"
      }
  }
}
