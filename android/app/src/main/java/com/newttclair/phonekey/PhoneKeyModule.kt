package com.newttclair.phonekey

// This phone's key: ANDROID_ID, hashed with the app's salt. ANDROID_ID is one
// per app signing key and phone (Android 8+): the same after a reinstall or
// clearing the app's data, new after a factory reset. The raw id never leaves
// this file. JS spec: src/native/NativePhoneKey.ts.

import android.annotation.SuppressLint
import android.provider.Settings
import com.facebook.react.bridge.ReactApplicationContext
import com.newttclair.specs.NativePhoneKeySpec
import java.security.MessageDigest

class PhoneKeyModule(private val context: ReactApplicationContext) :
  NativePhoneKeySpec(context) {

  override fun getName() = NAME

  @SuppressLint("HardwareIds")
  override fun hashedId(salt: String): String? {
    if (salt.isEmpty()) return null
    val raw =
      try {
        Settings.Secure.getString(context.contentResolver, Settings.Secure.ANDROID_ID)
      } catch (_: Exception) {
        null
      }
    // An old Android bug gave many phones this same id: never use it.
    if (raw.isNullOrBlank() || raw == BAD_ID) return null
    return try {
      val digest = MessageDigest.getInstance("SHA-256").digest("$salt:$raw".toByteArray(Charsets.UTF_8))
      digest.joinToString("") { "%02x".format(it) }
    } catch (_: Exception) {
      null
    }
  }

  companion object {
    const val NAME = "PhoneKey"
    private const val BAD_ID = "9774d56d682e549c"
  }
}
