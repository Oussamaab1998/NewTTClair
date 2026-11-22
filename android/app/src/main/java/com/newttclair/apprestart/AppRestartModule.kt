package com.newttclair.apprestart

// The « Mode nuit » switch restarts the JavaScript so the new colours load.
// JS spec: src/native/NativeAppRestart.ts.

import com.facebook.react.ReactApplication
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.UiThreadUtil
import com.newttclair.specs.NativeAppRestartSpec

class AppRestartModule(private val context: ReactApplicationContext) :
  NativeAppRestartSpec(context) {

  override fun getName() = NAME

  override fun restart(reason: String) {
    val app = context.applicationContext as? ReactApplication ?: return
    UiThreadUtil.runOnUiThread { app.reactHost?.reload(reason) }
  }

  companion object {
    const val NAME = "AppRestart"
  }
}
