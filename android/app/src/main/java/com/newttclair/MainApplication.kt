package com.newttclair

import android.app.Application
import com.facebook.react.PackageList
import com.facebook.react.ReactApplication
import com.facebook.react.ReactHost
import com.facebook.react.ReactNativeApplicationEntryPoint.loadReactNative
import com.facebook.react.defaults.DefaultReactHost.getDefaultReactHost
import com.newttclair.apprestart.AppRestartPackage
import com.newttclair.phonekey.PhoneKeyPackage
import com.newttclair.speech.SpeechLinePackage

class MainApplication : Application(), ReactApplication {

  override val reactHost: ReactHost by lazy {
    getDefaultReactHost(
      context = applicationContext,
      packageList =
        PackageList(this).packages.apply {
          // «Dis ta ligne»: the app's own speech module (docs/VOICE_PLAN.md).
          add(SpeechLinePackage())
          add(AppRestartPackage())
          add(PhoneKeyPackage())
        },
    )
  }

  override fun onCreate() {
    super.onCreate()
    loadReactNative(this)
  }
}
