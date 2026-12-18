// This phone's key: a random id in the Keychain, hashed with the app's salt.
// JS spec: src/native/NativePhoneKey.ts.

#import <Foundation/Foundation.h>
#import <TteclairSpecs/TteclairSpecs.h>

NS_ASSUME_NONNULL_BEGIN

@interface RCTPhoneKey : NSObject <NativePhoneKeySpec>
@end

NS_ASSUME_NONNULL_END
