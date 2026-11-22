// «Dis ta ligne» (docs/VOICE_PLAN.md): the phone's speech recognizer as a
// Turbo Native Module. JS spec: src/native/NativeSpeechLine.ts.

#import <Foundation/Foundation.h>
#import <TteclairSpecs/TteclairSpecs.h>

NS_ASSUME_NONNULL_BEGIN

@interface RCTSpeechLine : NativeSpeechLineSpecBase <NativeSpeechLineSpec>
@end

NS_ASSUME_NONNULL_END
