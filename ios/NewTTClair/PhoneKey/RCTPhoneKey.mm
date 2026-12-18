#import "RCTPhoneKey.h"

#import <CommonCrypto/CommonDigest.h>
#import <Security/Security.h>

// One random id per phone, kept in the Keychain. iOS keeps Keychain items
// when the app is deleted, so a reinstall reads the same id. The item is
// `AfterFirstUnlockThisDeviceOnly`: it is never synced through iCloud and
// never restored onto another phone from a backup. Only its salted SHA-256
// leaves this file.

static NSString *const kService = @"app.mathclair.phonekey";
static NSString *const kAccount = @"phone-key.v1";

static NSDictionary *BaseQuery(void)
{
  return @{
    (__bridge id)kSecClass : (__bridge id)kSecClassGenericPassword,
    (__bridge id)kSecAttrService : kService,
    (__bridge id)kSecAttrAccount : kAccount,
  };
}

static NSString *_Nullable ReadId(void)
{
  NSMutableDictionary *q = [BaseQuery() mutableCopy];
  q[(__bridge id)kSecReturnData] = @YES;
  q[(__bridge id)kSecMatchLimit] = (__bridge id)kSecMatchLimitOne;
  CFTypeRef out = NULL;
  OSStatus s = SecItemCopyMatching((__bridge CFDictionaryRef)q, &out);
  if (s != errSecSuccess || out == NULL) {
    return nil;
  }
  NSData *data = (__bridge_transfer NSData *)out;
  NSString *v = [[NSString alloc] initWithData:data encoding:NSUTF8StringEncoding];
  return v.length >= 32 ? v : nil;
}

static NSString *_Nullable NewId(void)
{
  uint8_t bytes[32];
  if (SecRandomCopyBytes(kSecRandomDefault, sizeof(bytes), bytes) != errSecSuccess) {
    return nil;
  }
  NSMutableString *hex = [NSMutableString stringWithCapacity:64];
  for (size_t i = 0; i < sizeof(bytes); i++) {
    [hex appendFormat:@"%02x", bytes[i]];
  }
  return hex;
}

static NSString *_Nullable ReadOrMakeId(void)
{
  NSString *have = ReadId();
  if (have != nil) {
    return have;
  }
  NSString *fresh = NewId();
  if (fresh == nil) {
    return nil;
  }
  NSMutableDictionary *add = [BaseQuery() mutableCopy];
  add[(__bridge id)kSecValueData] = [fresh dataUsingEncoding:NSUTF8StringEncoding];
  add[(__bridge id)kSecAttrAccessible] =
      (__bridge id)kSecAttrAccessibleAfterFirstUnlockThisDeviceOnly;
  OSStatus s = SecItemAdd((__bridge CFDictionaryRef)add, NULL);
  if (s == errSecSuccess) {
    return fresh;
  }
  // Another thread added it first: use the stored one.
  return s == errSecDuplicateItem ? ReadId() : nil;
}

@implementation RCTPhoneKey {
  NSString *_Nullable _id;
}

RCT_EXPORT_MODULE(PhoneKey)

+ (BOOL)requiresMainQueueSetup
{
  return NO;
}

- (std::shared_ptr<facebook::react::TurboModule>)getTurboModule:
    (const facebook::react::ObjCTurboModule::InitParams &)params
{
  return std::make_shared<facebook::react::NativePhoneKeySpecJSI>(params);
}

- (NSString *_Nullable)hashedId:(NSString *)salt
{
  @synchronized(self) {
    if (_id == nil) {
      _id = ReadOrMakeId();
    }
  }
  NSString *raw = _id;
  if (raw == nil || salt.length == 0) {
    return nil;
  }
  NSData *input =
      [[NSString stringWithFormat:@"%@:%@", salt, raw] dataUsingEncoding:NSUTF8StringEncoding];
  uint8_t digest[CC_SHA256_DIGEST_LENGTH];
  CC_SHA256(input.bytes, (CC_LONG)input.length, digest);
  NSMutableString *hex = [NSMutableString stringWithCapacity:CC_SHA256_DIGEST_LENGTH * 2];
  for (int i = 0; i < CC_SHA256_DIGEST_LENGTH; i++) {
    [hex appendFormat:@"%02x", digest[i]];
  }
  return hex;
}

@end
