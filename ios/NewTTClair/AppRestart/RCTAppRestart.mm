#import "RCTAppRestart.h"

#import <React/RCTReloadCommand.h>

@implementation RCTAppRestart

RCT_EXPORT_MODULE(AppRestart)

+ (BOOL)requiresMainQueueSetup
{
  return NO;
}

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params
{
  return std::make_shared<facebook::react::NativeAppRestartSpecJSI>(params);
}

// React Native's own reload command: the app's host listens to it in every
// build (RCTHost registers for it), not only in debug.
- (void)restart:(NSString *)reason
{
  dispatch_async(dispatch_get_main_queue(), ^{
    RCTTriggerReloadCommandListeners(reason);
  });
}

@end
