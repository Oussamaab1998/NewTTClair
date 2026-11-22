// The « Mode nuit » switch restarts the JavaScript so the new colours load.
// JS spec: src/native/NativeAppRestart.ts.

#import <Foundation/Foundation.h>
#import <TteclairSpecs/TteclairSpecs.h>

NS_ASSUME_NONNULL_BEGIN

@interface RCTAppRestart : NSObject <NativeAppRestartSpec>
@end

NS_ASSUME_NONNULL_END
