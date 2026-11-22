// «Dis ta ligne» (docs/VOICE_PLAN.md): SFSpeechRecognizer in French, on the
// device when asked (no audio leaves the phone), with the exercise's words as
// contextual strings. Nothing is recorded: the microphone's buffers go to the
// recognizer and are dropped; only the words come back to JS.
// `audioFile` reads a file instead of the microphone (simulator checks).

#import "RCTSpeechLine.h"

#import <AVFoundation/AVFoundation.h>
#import <Speech/Speech.h>

// kAFAssistantErrorDomain codes: nothing heard; cancelled.
static const NSInteger kNoSpeech = 1110;
static const NSInteger kCancelledA = 216;
static const NSInteger kCancelledB = 301;
// The level is sent at most this often (seconds).
static const NSTimeInterval kLevelEvery = 0.1;

@implementation RCTSpeechLine {
  SFSpeechRecognizer *_recognizer;
  SFSpeechRecognitionRequest *_request;
  SFSpeechRecognitionTask *_task;
  AVAudioEngine *_audio;
  BOOL _ended;
  NSTimeInterval _lastLevel;
  // After a pause the recognizer starts a new utterance and drops the words
  // before it from its results (iOS 17+; seen on the simulator 2026-11-21:
  // «e puissance x sur un plus …» came back as «Sur X»). The earlier
  // utterances are kept here and put back in front.
  NSString *_kept;
  NSString *_current;
  // When the current utterance's last word ends (0 while the results carry no
  // times: the server's partial results).
  NSTimeInterval _currentEnd;
  // The recognizer closed the current utterance (a pause): the next result
  // is a new one.
  BOOL _currentDone;
}

RCT_EXPORT_MODULE(SpeechLine)

+ (BOOL)requiresMainQueueSetup
{
  return NO;
}

// The recognizer, the audio engine and the events all run on the main queue.
- (dispatch_queue_t)methodQueue
{
  return dispatch_get_main_queue();
}

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params
{
  return std::make_shared<facebook::react::NativeSpeechLineSpecJSI>(params);
}

- (void)availability:(NSString *)locale
             resolve:(RCTPromiseResolveBlock)resolve
              reject:(RCTPromiseRejectBlock)reject
{
  SFSpeechRecognizer *r =
      [[SFSpeechRecognizer alloc] initWithLocale:[NSLocale localeWithLocaleIdentifier:locale]];
  resolve(@{
    @"available" : @(r != nil && r.isAvailable),
    @"onDevice" : @(r != nil && r.supportsOnDeviceRecognition),
    // iOS has no API to download a recognition language from an app.
    @"downloadable" : @NO,
  });
}

// Android only (the mic offers the French download there); see availability.
- (void)downloadLanguage:(NSString *)locale
                 resolve:(RCTPromiseResolveBlock)resolve
                  reject:(RCTPromiseRejectBlock)reject
{
  resolve(@"unsupported");
}

- (void)requestPermission:(RCTPromiseResolveBlock)resolve reject:(RCTPromiseRejectBlock)reject
{
  [SFSpeechRecognizer requestAuthorization:^(SFSpeechRecognizerAuthorizationStatus status) {
    if (status != SFSpeechRecognizerAuthorizationStatusAuthorized) {
      resolve(@"denied");
      return;
    }
    if (@available(iOS 17.0, *)) {
      [AVAudioApplication requestRecordPermissionWithCompletionHandler:^(BOOL granted) {
        resolve(granted ? @"granted" : @"denied");
      }];
    } else {
      [[AVAudioSession sharedInstance] requestRecordPermission:^(BOOL granted) {
        resolve(granted ? @"granted" : @"denied");
      }];
    }
  }];
}

- (void)start:(JS::NativeSpeechLine::SpeechOptions &)options
{
  [self teardown];
  _ended = NO;
  _kept = @"";
  _current = @"";
  _currentEnd = 0;
  _currentDone = NO;
  NSString *locale = options.locale();
  NSString *file = options.audioFile();
  BOOL onDeviceOnly = options.onDeviceOnly();
  NSMutableArray<NSString *> *hints = [NSMutableArray new];
  auto words = options.hints();
  for (size_t i = 0; i < words.size(); i++) {
    [hints addObject:words[i]];
  }

  _recognizer = [[SFSpeechRecognizer alloc] initWithLocale:[NSLocale localeWithLocaleIdentifier:locale]];
  if (_recognizer == nil || !_recognizer.isAvailable) {
    [self fail:@"not_available" message:@"No recognizer for this language now."];
    return;
  }
  if (onDeviceOnly && !_recognizer.supportsOnDeviceRecognition) {
    [self fail:@"no_on_device" message:@"This phone cannot recognize this language on the device."];
    return;
  }

  SFSpeechRecognitionRequest *request;
  if (file.length > 0) {
    request = [[SFSpeechURLRecognitionRequest alloc] initWithURL:[NSURL fileURLWithPath:file]];
  } else {
    SFSpeechAudioBufferRecognitionRequest *buffers = [SFSpeechAudioBufferRecognitionRequest new];
    NSError *error = nil;
    AVAudioSession *session = [AVAudioSession sharedInstance];
    [session setCategory:AVAudioSessionCategoryRecord
                    mode:AVAudioSessionModeMeasurement
                 options:AVAudioSessionCategoryOptionDuckOthers
                   error:&error];
    if (error == nil) {
      [session setActive:YES withOptions:AVAudioSessionSetActiveOptionNotifyOthersOnDeactivation error:&error];
    }
    if (error != nil) {
      [self fail:@"audio" message:error.localizedDescription];
      return;
    }
    _audio = [AVAudioEngine new];
    AVAudioInputNode *input = _audio.inputNode;
    AVAudioFormat *format = [input outputFormatForBus:0];
    __weak RCTSpeechLine *weakSelf = self;
    [input installTapOnBus:0
                bufferSize:1024
                    format:format
                     block:^(AVAudioPCMBuffer *buffer, AVAudioTime *when) {
                       [buffers appendAudioPCMBuffer:buffer];
                       [weakSelf level:buffer];
                     }];
    [_audio prepare];
    if (![_audio startAndReturnError:&error]) {
      [self fail:@"audio" message:error.localizedDescription ?: @"The microphone did not start."];
      return;
    }
    request = buffers;
  }
  request.shouldReportPartialResults = YES;
  request.contextualStrings = hints;
  request.taskHint = SFSpeechRecognitionTaskHintDictation;
  if (onDeviceOnly) {
    request.requiresOnDeviceRecognition = YES;
  }
  if (@available(iOS 16.0, *)) {
    request.addsPunctuation = NO;
  }
  _request = request;
  __weak RCTSpeechLine *weakSelf = self;
  _task = [_recognizer recognitionTaskWithRequest:request
                                    resultHandler:^(SFSpeechRecognitionResult *result, NSError *error) {
                                      dispatch_async(dispatch_get_main_queue(), ^{
                                        [weakSelf handle:result error:error];
                                      });
                                    }];
  // The microphone's buffers go to the request from the start, so nothing he
  // says from now on is lost: the panel can say «Je t'écoute».
  [self emitOnReady];
}

- (void)stop
{
  // No more audio: the recognizer sends its final result, then the end.
  [self stopAudio];
  if ([_request isKindOfClass:[SFSpeechAudioBufferRecognitionRequest class]]) {
    [(SFSpeechAudioBufferRecognitionRequest *)_request endAudio];
  }
}

- (void)cancel
{
  [_task cancel];
  [self finish];
}

#pragma mark - Results

- (void)handle:(SFSpeechRecognitionResult *)result error:(NSError *)error
{
  if (_ended) {
    return;
  }
  if (result != nil) {
    SFTranscription *best = result.bestTranscription;
    NSString *text = best.formattedString;
    NSTimeInterval start = best.segments.count > 0 ? best.segments.firstObject.timestamp : 0;
    SFTranscriptionSegment *last = best.segments.lastObject;
    NSTimeInterval end = last != nil ? last.timestamp + last.duration : 0;
    // A new utterance starts after the previous one ended; a refined result of
    // the same one starts before it ended. Without times, the recognizer's
    // «utterance closed» mark decides. A result that repeats the current
    // words is a refinement (the simulator's final result, 2026-11-21: the
    // line came back twice).
    BOOL timed = end > 0 && _currentEnd > 0;
    BOOL after = timed && start >= _currentEnd - 0.05;
    BOOL fresh = after || (!timed && _currentDone);
    if (_current.length > 0 && fresh && ![RCTSpeechLine text:text startsWith:_current]) {
      _kept = [RCTSpeechLine join:_kept with:_current];
    }
#if DEBUG
    NSLog(@"[voice-partial] start=%.2f end=%.2f final=%d closed=%d text=%@", start, end, result.isFinal,
          result.speechRecognitionMetadata != nil, text);
#endif
    _current = text;
    _currentEnd = end;
    _currentDone = result.speechRecognitionMetadata != nil && !result.isFinal;
    NSMutableArray<NSString *> *texts =
        [NSMutableArray arrayWithObject:[RCTSpeechLine join:_kept with:text]];
    for (SFTranscription *t in result.transcriptions) {
      if (texts.count >= 3) {
        break;
      }
      NSString *text = [RCTSpeechLine join:_kept with:t.formattedString];
      if (![texts containsObject:text]) {
        [texts addObject:text];
      }
    }
#if DEBUG
    if (result.isFinal) {
      // Simulator checks read these from the device log (docs/VOICE_PLAN.md).
      NSLog(@"[voice] %@", [texts componentsJoinedByString:@" | "]);
    }
#endif
    [self emitOnResult:@{@"transcripts" : texts, @"final" : @(result.isFinal)}];
    if (result.isFinal) {
      [self finish];
    }
    return;
  }
  if (error != nil) {
    if (error.code == kCancelledA || error.code == kCancelledB) {
      [self finish];
      return;
    }
    [self fail:error.code == kNoSpeech ? @"no_speech" : @"failed" message:error.localizedDescription];
  }
}

- (void)level:(AVAudioPCMBuffer *)buffer
{
  NSTimeInterval now = [NSDate timeIntervalSinceReferenceDate];
  if (now - _lastLevel < kLevelEvery || buffer.floatChannelData == nil || buffer.frameLength == 0) {
    return;
  }
  _lastLevel = now;
  const float *samples = buffer.floatChannelData[0];
  double sum = 0;
  for (AVAudioFrameCount i = 0; i < buffer.frameLength; i++) {
    sum += samples[i] * samples[i];
  }
  double rms = sqrt(sum / buffer.frameLength);
  double db = rms > 0 ? 20 * log10(rms) : -100;
  double level = MIN(1.0, MAX(0.0, (db + 50) / 50));
  __weak RCTSpeechLine *weakSelf = self;
  dispatch_async(dispatch_get_main_queue(), ^{
    RCTSpeechLine *strong = weakSelf;
    if (strong != nil && !strong->_ended) {
      [strong emitOnLevel:@(level)];
    }
  });
}

+ (BOOL)text:(NSString *)text startsWith:(NSString *)prefix
{
  return [text rangeOfString:prefix options:NSAnchoredSearch | NSCaseInsensitiveSearch].location != NSNotFound;
}

// The kept utterances, then this one; a result that already holds them (a
// final result over the whole audio) is not doubled.
+ (NSString *)join:(NSString *)before with:(NSString *)after
{
  if (before.length == 0 || [RCTSpeechLine text:after startsWith:before]) {
    return after;
  }
  return after.length == 0 ? before : [NSString stringWithFormat:@"%@ %@", before, after];
}

#pragma mark - End

- (void)fail:(NSString *)code message:(NSString *)message
{
  if (_ended) {
    return;
  }
  [self emitOnError:@{@"code" : code, @"message" : message ?: @""}];
  [self finish];
}

- (void)finish
{
  if (_ended) {
    return;
  }
  _ended = YES;
  [self teardown];
  [self emitOnEnd];
}

- (void)stopAudio
{
  if (_audio != nil) {
    [_audio.inputNode removeTapOnBus:0];
    [_audio stop];
    _audio = nil;
    [[AVAudioSession sharedInstance] setActive:NO
                                   withOptions:AVAudioSessionSetActiveOptionNotifyOthersOnDeactivation
                                         error:nil];
  }
}

- (void)teardown
{
  [self stopAudio];
  _request = nil;
  _task = nil;
  _recognizer = nil;
}

- (void)invalidate
{
  [_task cancel];
  _ended = YES;
  [self teardown];
}

@end
