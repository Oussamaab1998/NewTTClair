/**
 * Shared pieces of the account screens (mockups 6c to 6h): the header (the
 * app frame reads right to left: back «→» on the right, title aligned
 * right), the buttons, the e-mail / phone switch and fields, the password
 * field, the alert line, the in-screen dialog. The account words are
 * French in both locales, so the content reads left to right
 * (theme.mathSide.row, text aligned left).
 */
import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

import { formatDay } from '../../../account/AccountProvider';
import { formatPhone } from '../../../account/identifier';
import { CATALOG, summaryOf } from '../../exercises';
import { exerciseName } from '../../../mistakes/view';
import { theme } from '../../../theme';

/** Shape cues (not text: no i18n). */
const BACK_MARK = '→';
export const CHECK_MARK = '✓';
const ALERT_MARK = '!';
const CLOSE_MARK = '✕';

export type IdKind = 'email' | 'phone';
const KINDS: readonly IdKind[] = ['email', 'phone'];

/** The French name of an exercise («Probabilités conditionnelles»), or null when unknown. */
export function exerciseTitle(id: string | null | undefined): string | null {
  if (!id) {
    return null;
  }
  const e = CATALOG.find(x => x.id === id);
  const s = e ? summaryOf(e) : null;
  return s?.ok ? exerciseName(s.titleFr) : null;
}

/**
 * «31 juillet 2027». formatDay takes a `t` that accepts any key; the app's
 * `t` is typed to its known keys (same function at run time).
 */
export function useFormatDay(): (ms: number) => string {
  const { t } = useTranslation();
  const anyKey = t as unknown as Parameters<typeof formatDay>[1];
  return ms => formatDay(ms, anyKey);
}

/** What he typed or pasted in the phone field, as the 8 digits after +216 (as far as it goes). */
export function phoneDigits(typed: string): string {
  const d = typed.replace(/\D/g, '');
  const local = d.startsWith('00216')
    ? d.slice(5)
    : d.length > 8 && d.startsWith('216')
    ? d.slice(3)
    : d;
  return local.slice(0, 8);
}

export function AccountHeader({
  title,
  subtitle,
  onBack,
}: {
  /** None: the screen's own big title says it (6e). */
  title?: string | undefined;
  subtitle?: string | undefined;
  onBack: () => void;
}) {
  const { t } = useTranslation();
  return (
    <View style={styles.header}>
      <Pressable
        style={styles.headerButton}
        accessibilityRole="button"
        accessibilityLabel={t('account.back')}
        testID="account-back"
        onPress={onBack}
      >
        <Text style={styles.headerMark}>{BACK_MARK}</Text>
      </Pressable>
      <View style={styles.headerTitle}>
        {title !== undefined && (
          <Text style={styles.headerText} accessibilityRole="header">
            {title}
          </Text>
        )}
        {subtitle !== undefined && (
          <Text style={styles.headerSub}>{subtitle}</Text>
        )}
      </View>
    </View>
  );
}

/** A screen of the flow: the header, its scrolling content, and a dialog over it when one is open. */
export function AccountScreen({
  testID,
  title,
  subtitle,
  onBack,
  overlay,
  children,
}: {
  testID: string;
  title?: string | undefined;
  subtitle?: string | undefined;
  onBack: () => void;
  overlay?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <View style={styles.root} testID={testID}>
      <AccountHeader title={title} subtitle={subtitle} onBack={onBack} />
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets
      >
        {children}
      </ScrollView>
      {overlay}
    </View>
  );
}

export function Button({
  label,
  onPress,
  kind = 'primary',
  disabled = false,
  testID,
}: {
  label: string;
  onPress: () => void;
  /** primary: filled ink; secondary: outlined; link: pen text; danger: red text. */
  kind?: 'primary' | 'secondary' | 'link' | 'danger';
  disabled?: boolean;
  testID?: string;
}) {
  const look =
    kind === 'primary'
      ? [styles.primary, disabled && styles.primaryOff]
      : kind === 'secondary'
      ? styles.secondary
      : styles.link;
  const text =
    kind === 'primary'
      ? styles.primaryText
      : kind === 'secondary'
      ? styles.secondaryText
      : kind === 'danger'
      ? styles.dangerText
      : styles.linkText;
  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        look,
        pressed && !disabled && styles.pressed,
      ]}
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      testID={testID}
      onPress={onPress}
    >
      <Text style={text}>{label}</Text>
    </Pressable>
  );
}

/** «Se connecter avec»: E-mail or Téléphone (a two-option radio group). */
export function KindSwitch({
  kind,
  onKind,
}: {
  kind: IdKind;
  onKind: (k: IdKind) => void;
}) {
  const { t } = useTranslation();
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{t('account.create.with')}</Text>
      <View
        style={styles.switch}
        accessibilityRole="radiogroup"
        accessibilityLabel={t('account.create.with')}
      >
        {KINDS.map(k => (
          <Pressable
            key={k}
            style={[styles.switchOption, k === kind && styles.switchOn]}
            accessibilityRole="radio"
            accessibilityState={{ selected: k === kind }}
            testID={`account-kind-${k}`}
            onPress={() => onKind(k)}
          >
            <Text
              style={[styles.switchText, k === kind && styles.switchTextOn]}
            >
              {t(
                k === 'email' ? 'account.create.email' : 'account.create.phone',
              )}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

export function EmailField({
  value,
  onChange,
}: {
  value: string;
  onChange: (v: string) => void;
}) {
  const { t } = useTranslation();
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{t('account.create.emailLabel')}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChange}
        accessibilityLabel={t('account.create.emailLabel')}
        keyboardType="email-address"
        autoComplete="email"
        textContentType="emailAddress"
        autoCapitalize="none"
        autoCorrect={false}
        testID="account-email"
      />
    </View>
  );
}

/** +216 in a chip, then the 8 digits shown as `98 123 456`. */
export function PhoneField({
  digits,
  onDigits,
}: {
  digits: string;
  onDigits: (d: string) => void;
}) {
  const { t } = useTranslation();
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{t('account.create.phoneLabel')}</Text>
      <View style={styles.phoneRow}>
        <View style={styles.prefix}>
          <Text style={styles.prefixText}>
            {t('account.create.phonePrefix')}
          </Text>
        </View>
        <TextInput
          style={[styles.input, styles.grow]}
          value={formatPhone(digits)}
          onChangeText={v => onDigits(phoneDigits(v))}
          accessibilityLabel={t('account.create.phoneLabel')}
          keyboardType="phone-pad"
          autoComplete="tel"
          textContentType="telephoneNumber"
          autoCorrect={false}
          testID="account-phone"
        />
      </View>
    </View>
  );
}

export function PasswordField({
  value,
  onChange,
  isNew,
  hint = false,
}: {
  value: string;
  onChange: (v: string) => void;
  /** A new password (the account form) or his own (signing in). */
  isNew: boolean;
  /** «8 caractères au moins.» */
  hint?: boolean;
}) {
  const { t } = useTranslation();
  const [shown, setShown] = React.useState(false);
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{t('account.create.passwordLabel')}</Text>
      <View style={styles.phoneRow}>
        <TextInput
          style={[styles.input, styles.grow]}
          value={value}
          onChangeText={onChange}
          accessibilityLabel={t('account.create.passwordLabel')}
          secureTextEntry={!shown}
          autoComplete={isNew ? 'new-password' : 'current-password'}
          // Never `newPassword` on iOS, even for a new account: iOS then
          // fills the field with its own «Strong Password», paints it yellow
          // and hides it, and the student sees an empty box and «8
          // caractères au moins» with no idea why (2026-11-28, simulator).
          // An explicit textContentType wins over autoComplete on iOS, so
          // Android keeps its `new-password` hint.
          textContentType="password"
          autoCapitalize="none"
          autoCorrect={false}
          testID="account-password"
        />
        <Pressable
          style={styles.showButton}
          accessibilityRole="button"
          testID="account-password-show"
          onPress={() => setShown(s => !s)}
        >
          <Text style={styles.linkText}>
            {t(shown ? 'account.create.hide' : 'account.create.show')}
          </Text>
        </Pressable>
      </View>
      {hint && (
        <Text style={styles.hint}>{t('account.create.passwordHint')}</Text>
      )}
    </View>
  );
}

/** A refusal or an error: a mark and words (never colour alone), read out at once. */
export function AlertLine({ text, testID }: { text: string; testID?: string }) {
  return (
    <View
      style={styles.alert}
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      testID={testID}
    >
      <Text style={styles.alertMark}>{ALERT_MARK}</Text>
      <Text style={styles.alertText}>{text}</Text>
    </View>
  );
}

/** A quiet notice he closes (signed out because another phone took the account). */
export function Notice({
  text,
  onClose,
  testID,
}: {
  text: string;
  onClose: () => void;
  testID?: string;
}) {
  const { t } = useTranslation();
  return (
    <View style={styles.notice} accessibilityRole="alert" testID={testID}>
      <Text style={[styles.noticeText, styles.grow]}>{text}</Text>
      <Pressable
        style={styles.noticeClose}
        accessibilityRole="button"
        accessibilityLabel={t('account.back')}
        testID={testID ? `${testID}-close` : undefined}
        onPress={onClose}
      >
        <Text style={styles.noticeText}>{CLOSE_MARK}</Text>
      </Pressable>
    </View>
  );
}

/**
 * A question over the screen (a scrim and a card; not an RN Modal): the
 * other-phone warning, «Supprimer ton compte».
 */
export function Dialog({
  title,
  text,
  confirm,
  cancel,
  onConfirm,
  onCancel,
  danger = false,
  busy = false,
  testID,
}: {
  title: string;
  text: string;
  confirm: string;
  cancel: string;
  onConfirm: () => void;
  onCancel: () => void;
  /** The confirm button says a loss (red outline and words). */
  danger?: boolean;
  busy?: boolean;
  testID: string;
}) {
  return (
    <View style={styles.scrim}>
      <View
        style={styles.dialog}
        role="alertdialog"
        aria-modal
        accessibilityViewIsModal
        testID={testID}
      >
        <Text style={styles.dialogTitle} accessibilityRole="header">
          {title}
        </Text>
        <Text style={styles.text}>{text}</Text>
        <Pressable
          style={[
            styles.button,
            danger ? styles.dangerOutline : styles.primary,
          ]}
          accessibilityRole="button"
          accessibilityState={{ disabled: busy }}
          disabled={busy}
          testID={`${testID}-confirm`}
          onPress={onConfirm}
        >
          <Text style={danger ? styles.dangerText : styles.primaryText}>
            {confirm}
          </Text>
        </Pressable>
        <Button
          kind="secondary"
          label={cancel}
          onPress={onCancel}
          testID={`${testID}-cancel`}
        />
      </View>
    </View>
  );
}

/** A tick box with its sentence; the whole row is the target. */
export function CheckRow({
  checked,
  onToggle,
  label,
  testID,
}: {
  checked: boolean;
  onToggle: () => void;
  label: string;
  testID?: string;
}) {
  return (
    <Pressable
      style={styles.checkRow}
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      testID={testID}
      onPress={onToggle}
    >
      <View style={[styles.box, checked && styles.boxOn]}>
        {checked && <Text style={styles.boxMark}>{CHECK_MARK}</Text>}
      </View>
      <Text style={[styles.text, styles.grow]}>{label}</Text>
    </Pressable>
  );
}

/** A person, for the profile card (decorative: the words carry the meaning). */
export function PersonIcon() {
  const size = theme.size.homeIcon;
  return (
    <View style={styles.personCircle}>
      <Svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        accessible={false}
        importantForAccessibility="no-hide-descendants"
      >
        <Circle
          cx="12"
          cy="9"
          r="3.5"
          fill="none"
          stroke={theme.color.ink}
          strokeWidth={theme.border.thick}
        />
        <Path
          d="M5.5 19c0.8-3.4 3.4-5 6.5-5s5.7 1.6 6.5 5"
          fill="none"
          stroke={theme.color.ink}
          strokeWidth={theme.border.thick}
          strokeLinecap="round"
        />
      </Svg>
    </View>
  );
}

export const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.color.backgroundApp },
  content: {
    padding: theme.layout.gutter,
    gap: theme.space.lg,
    paddingBottom: theme.space.section,
  },
  header: {
    flexDirection: theme.reading.row,
    alignItems: 'center',
    paddingHorizontal: theme.space.lg,
    paddingVertical: theme.space.sm,
    gap: theme.space.md,
    borderBottomColor: theme.color.borderDefault,
    borderBottomWidth: theme.border.line,
  },
  headerButton: {
    width: theme.size.touch,
    height: theme.size.touch,
    borderRadius: theme.radius.button,
    borderColor: theme.color.borderDefault,
    borderWidth: theme.border.line,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.color.surfaceCard,
  },
  headerMark: { ...theme.font.header, color: theme.color.textPrimary },
  headerTitle: { flex: 1 },
  headerText: {
    ...theme.font.header,
    color: theme.color.textPrimary,
    textAlign: 'right',
  },
  headerSub: {
    ...theme.font.small,
    color: theme.color.textSecondary,
    textAlign: 'right',
  },
  grow: { flex: 1 },
  title: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textPrimary,
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  text: {
    ...theme.font.body,
    color: theme.color.textPrimary,
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  muted: {
    ...theme.font.small,
    color: theme.color.textSecondary,
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  hint: {
    ...theme.font.small,
    color: theme.color.textSecondary,
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  section: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textSecondary,
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  card: {
    backgroundColor: theme.color.card,
    borderRadius: theme.radius.card,
    borderWidth: theme.border.line,
    borderColor: theme.color.border,
    padding: theme.space.lg,
    gap: theme.space.sm,
  },
  row: {
    flexDirection: theme.mathSide.row,
    alignItems: 'center',
    gap: theme.space.sm,
  },
  rowSpread: {
    flexDirection: theme.mathSide.row,
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: theme.space.sm,
  },
  field: { gap: theme.space.xxs },
  label: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textPrimary,
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  input: {
    minHeight: theme.size.touch,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderControl,
    borderRadius: theme.radius.button,
    backgroundColor: theme.color.card,
    paddingHorizontal: theme.space.lg,
    fontFamily: theme.font.family.ui.regular,
    fontSize: theme.font.size.bodyLarge,
    color: theme.color.textPrimary,
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  phoneRow: {
    flexDirection: theme.mathSide.row,
    alignItems: 'center',
    gap: theme.space.sm,
  },
  prefix: {
    minHeight: theme.size.touch,
    justifyContent: 'center',
    paddingHorizontal: theme.space.lg,
    borderRadius: theme.radius.button,
    borderWidth: theme.border.line,
    borderColor: theme.color.border,
    backgroundColor: theme.color.surfaceMuted,
  },
  prefixText: {
    fontFamily: theme.font.family.ui.bold,
    fontSize: theme.font.size.bodyLarge,
    color: theme.color.textPrimary,
  },
  showButton: {
    minHeight: theme.size.touch,
    minWidth: theme.size.touch,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.space.sm,
  },
  switch: {
    flexDirection: theme.mathSide.row,
    gap: theme.space.xs,
  },
  switchOption: {
    flex: 1,
    minHeight: theme.size.touch,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.space.lg,
    borderRadius: theme.radius.pill,
    borderWidth: theme.border.line,
    borderColor: theme.color.borderControl,
    backgroundColor: theme.color.card,
  },
  switchOn: { backgroundColor: theme.color.inkFill, borderColor: theme.color.inkEdge },
  switchText: { ...theme.font.small, color: theme.color.textPrimary },
  switchTextOn: {
    color: theme.color.textOnAccent,
    fontFamily: theme.font.family.ui.bold,
  },
  button: {
    minHeight: theme.size.touch,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: theme.space.lg,
    borderRadius: theme.radius.button,
  },
  pressed: { opacity: theme.opacity.pressed },
  primary: { backgroundColor: theme.color.inkFill },
  primaryOff: { backgroundColor: theme.color.inkDisabledFill },
  primaryText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textOnAccent,
    textAlign: 'center',
  },
  secondary: {
    borderWidth: theme.border.line,
    borderColor: theme.color.inkEdge,
    backgroundColor: theme.color.card,
  },
  secondaryText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textPrimary,
    textAlign: 'center',
  },
  link: {},
  linkText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.pen,
    textAlign: 'center',
  },
  dangerText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.error.ink,
    textAlign: 'center',
  },
  dangerOutline: {
    borderWidth: theme.border.line,
    borderColor: theme.color.error.ink,
    backgroundColor: theme.color.card,
  },
  alert: {
    flexDirection: theme.mathSide.row,
    alignItems: 'flex-start',
    gap: theme.space.sm,
    padding: theme.space.md,
    borderRadius: theme.radius.tag,
    borderWidth: theme.border.thin,
    borderColor: theme.color.error.noteBorder,
    backgroundColor: theme.color.error.noteBg,
  },
  alertMark: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.error.ink,
  },
  alertText: {
    ...theme.font.body,
    flex: 1,
    color: theme.color.error.noteText,
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  notice: {
    flexDirection: theme.mathSide.row,
    alignItems: 'center',
    gap: theme.space.sm,
    paddingHorizontal: theme.space.md,
    borderRadius: theme.radius.tag,
    borderWidth: theme.border.thin,
    borderColor: theme.color.draft.border,
    backgroundColor: theme.color.draft.bg,
  },
  noticeText: {
    ...theme.font.small,
    color: theme.color.draft.text,
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  noticeClose: {
    minHeight: theme.size.touch,
    minWidth: theme.size.touch,
    alignItems: 'center',
    justifyContent: 'center',
  },
  /** A good thing: a ✓ and words on green. */
  ok: {
    flexDirection: theme.mathSide.row,
    alignItems: 'flex-start',
    gap: theme.space.sm,
    padding: theme.space.md,
    borderRadius: theme.radius.tag,
    borderWidth: theme.border.thin,
    borderColor: theme.color.correct.ink,
    backgroundColor: theme.color.correct.bg,
  },
  okMark: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.correct.ink,
  },
  okText: {
    ...theme.font.body,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.correct.text,
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  okNote: {
    ...theme.font.small,
    color: theme.color.correct.text,
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  /** The code as he types it and as it is shown: large, fixed-width letters. */
  code: {
    ...theme.font.header,
    fontFamily: theme.font.family.mono,
    color: theme.color.textPrimary,
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  scrim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: theme.color.scrim,
    justifyContent: 'center',
    paddingHorizontal: theme.layout.gutter,
  },
  dialog: {
    backgroundColor: theme.color.card,
    borderRadius: theme.radius.card,
    borderWidth: theme.border.line,
    borderColor: theme.color.border,
    padding: theme.space.xxl,
    gap: theme.space.lg,
  },
  dialogTitle: {
    ...theme.font.header,
    color: theme.color.textPrimary,
    textAlign: 'left',
    writingDirection: 'ltr',
  },
  checkRow: {
    flexDirection: theme.mathSide.row,
    alignItems: 'center',
    gap: theme.space.md,
    minHeight: theme.size.touch,
  },
  box: {
    width: theme.size.toneIcon,
    height: theme.size.toneIcon,
    borderRadius: theme.radius.xs,
    borderWidth: theme.border.thick,
    borderColor: theme.color.borderControl,
    backgroundColor: theme.color.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  boxOn: { backgroundColor: theme.color.inkFill, borderColor: theme.color.inkEdge },
  boxMark: {
    ...theme.font.small,
    fontFamily: theme.font.family.ui.bold,
    color: theme.color.textOnAccent,
  },
  personCircle: {
    width: theme.size.warmupBadge,
    height: theme.size.warmupBadge,
    borderRadius: theme.size.warmupBadge / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.color.surfaceMuted,
  },
});
