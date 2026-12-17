import '../../../i18n';

import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react-native';
import i18n from 'i18next';
import React, { useState } from 'react';

import { AccountProvider } from '../../../account/AccountProvider';
import { fakeAccountService } from '../../../account/fakeService';
import { parseEmail, parsePseudo } from '../../../account/identifier';
import type { AccountService } from '../../../account/service';
import {
  deviceId,
  guestState,
  saveAccount,
  signedIn,
} from '../../../account/state';
import type { Identifier } from '../../../account/types';
import { CATALOG } from '../../exercises';
import { exerciseName } from '../../../mistakes/view';
import { appStore } from '../../../storage/appStore';
import { memoryStore, type KeyValueStore } from '../../../storage/kv';
import { saveStudentClass } from '../chapters/studentClass';
import {
  AccountFlow,
  type AccountFlowProps,
  type AccountRoute,
} from './AccountFlow';

const PASSWORD = 'motdepasse1';
const email = parseEmail('sami@gmail.com') as Identifier;
const pseudo = parsePseudo('ali_23') as Identifier;

type Prepare = (service: AccountService, store: KeyValueStore) => Promise<void>;

/** The flow on a fresh fake server; `prepare` runs first (the server, and this phone's store). */
async function open(
  initial: AccountRoute,
  props: Partial<AccountFlowProps> = {},
  prepare?: Prepare,
) {
  const service = fakeAccountService(memoryStore());
  const store = memoryStore();
  if (prepare) {
    await prepare(service, store);
  }
  const onClose = jest.fn();
  await render(
    <AccountProvider
      service={service}
      store={store}
      eventSink={{ append() {} }}
      gate
    >
      <AccountFlow initial={initial} onClose={onClose} {...props} />
    </AccountProvider>,
  );
  return { service, store, onClose };
}

/** A parent that opens the profile again each time the flow closes (as the app does from the profile). */
function ProfileHost({ onSignedIn }: { onSignedIn: () => void }) {
  const [n, setN] = useState(0);
  return (
    <AccountFlow
      key={n}
      initial="profile"
      onClose={() => setN(x => x + 1)}
      onSignedIn={onSignedIn}
    />
  );
}

const create = (
  service: AccountService,
  identifier: Identifier,
  device: string,
) =>
  service.createAccount({
    identifier,
    password: PASSWORD,
    parentsAgree: true,
    cls: null,
    deviceId: device,
  });

/** An account signed in on this phone (as after «Se connecter»), with a code used when given. */
async function signedInHere(
  service: AccountService,
  store: KeyValueStore,
  code?: string,
) {
  const here = deviceId(store);
  const r = await create(service, email, here);
  if (!r.ok) {
    throw new Error(r.reason);
  }
  let access = r.access;
  if (code !== undefined) {
    const used = await service.redeemCode(code, here);
    if (!used.ok) {
      throw new Error(used.reason);
    }
    access = used.access;
  }
  saveAccount(store, signedIn(guestState(), r.session, access));
}

async function typeCode(code: string) {
  await fireEvent.changeText(screen.getByTestId('account-code-field'), code);
}

describe('the code screen', () => {
  it('a refused code says why: used, expired, unknown', async () => {
    await open('code');
    await typeCode('H3NB-7WZA');
    await fireEvent.press(screen.getByTestId('account-code-submit'));
    expect(
      await screen.findByText(i18n.t('account.code.refused.used')),
    ).toBeTruthy();

    await typeCode('r5tc 9mex');
    expect(screen.queryByTestId('account-code-refused')).toBeNull();
    await fireEvent.press(screen.getByTestId('account-code-submit'));
    expect(
      await screen.findByText(i18n.t('account.code.refused.expired')),
    ).toBeTruthy();

    await typeCode('K7QM4XPA');
    await fireEvent.press(screen.getByTestId('account-code-submit'));
    expect(
      await screen.findByText(i18n.t('account.code.refused.unknown')),
    ).toBeTruthy();
  });

  it('names the characters no code holds, and waits for a whole code', async () => {
    await open('code');
    await typeCode('k0l1');
    expect(screen.getByTestId('account-code-bad')).toBeTruthy();
    expect(
      screen.getByText(i18n.t('account.code.badChars', { chars: '0, L, 1' })),
    ).toBeTruthy();
    expect(screen.getByTestId('account-code-submit')).toBeDisabled();
  });

  it('a good code as a guest: shown with its dash, then «Crée ton compte»', async () => {
    await open('code');
    await typeCode('k7qm 4xpr');
    expect(screen.getByTestId('account-code-field').props.value).toBe(
      'K7QM-4XPR',
    );
    await fireEvent.press(screen.getByTestId('account-code-submit'));
    expect(await screen.findByTestId('account-create')).toBeTruthy();
    expect(screen.getByText(i18n.t('account.create.codeOk'))).toBeTruthy();
    expect(screen.getByText('K7QM-4XPR')).toBeTruthy();
  });

  it('names the locked exercise that opened it; «Plus tard» closes', async () => {
    const entry = CATALOG.find(e => e.result.ok);
    if (!entry?.result.ok) {
      throw new Error('no exercise in the catalog');
    }
    const name = exerciseName(entry.result.loaded.exercise.title.fr);
    const { onClose } = await open('code', { exerciseId: entry.id });
    expect(
      screen.getByText(i18n.t('account.code.locked', { title: name })),
    ).toBeTruthy();
    await fireEvent.press(screen.getByTestId('account-code-later'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('«Crée ton compte»', () => {
  async function toCreate(prepare?: Prepare) {
    const opened = await open('code', {}, prepare);
    await typeCode('K7QM-4XPR');
    await fireEvent.press(screen.getByTestId('account-code-submit'));
    await screen.findByTestId('account-create');
    return opened;
  }

  it('pseudo: an unchecked box is refused before calling; then the account is activated', async () => {
    const { service } = await toCreate();
    await fireEvent.press(screen.getByTestId('account-kind-pseudo'));
    await fireEvent.changeText(screen.getByTestId('account-pseudo'), 'Ali 23');
    expect(screen.getByTestId('account-pseudo').props.value).toBe('Ali23');
    await fireEvent.changeText(screen.getByTestId('account-pseudo'), 'a');
    await fireEvent.changeText(
      screen.getByTestId('account-password'),
      PASSWORD,
    );
    await fireEvent.press(screen.getByTestId('account-parents'));
    await fireEvent.press(screen.getByTestId('account-create-submit'));
    expect(
      screen.getByText(i18n.t('account.create.errors.invalid_pseudo')),
    ).toBeTruthy();
    await fireEvent.press(screen.getByTestId('account-parents'));
    await fireEvent.changeText(screen.getByTestId('account-pseudo'), 'Ali_23');
    await fireEvent.changeText(
      screen.getByTestId('account-password'),
      PASSWORD,
    );
    await fireEvent.press(screen.getByTestId('account-create-submit'));
    expect(
      screen.getByText(i18n.t('account.create.errors.parents')),
    ).toBeTruthy();
    expect(service.current()).toBeNull();

    await fireEvent.press(screen.getByTestId('account-parents'));
    expect(
      screen.getByTestId('account-parents').props.accessibilityState,
    ).toMatchObject({ checked: true });
    await fireEvent.press(screen.getByTestId('account-create-submit'));
    expect(await screen.findByTestId('account-done')).toBeTruthy();
    expect(screen.getByTestId('account-done-text')).toHaveTextContent(
      /31 juillet 2027/,
    );
    expect(service.current()?.kind).toBe('pseudo');
    expect(service.current()?.display).toBe('ali_23');
  });

  it('the new password never asks iOS for its yellow «Strong Password»', async () => {
    await toCreate();
    const field = screen.getByTestId('account-password');
    // `newPassword` made iOS fill and hide the field: an empty yellow box.
    expect(field.props.textContentType).toBe('password');
    // Android keeps the hint that this is a new password.
    expect(field.props.autoComplete).toBe('new-password');
  });

  it('a bad e-mail and a short password are refused before calling', async () => {
    const { service } = await toCreate();
    await fireEvent.changeText(screen.getByTestId('account-email'), 'sami@');
    await fireEvent.press(screen.getByTestId('account-create-submit'));
    expect(
      screen.getByText(i18n.t('account.create.errors.invalid_email')),
    ).toBeTruthy();
    await fireEvent.changeText(
      screen.getByTestId('account-email'),
      'sami@gmail.com',
    );
    await fireEvent.changeText(screen.getByTestId('account-password'), 'court');
    await fireEvent.press(screen.getByTestId('account-create-submit'));
    expect(
      screen.getByText(i18n.t('account.create.errors.weak_password')),
    ).toBeTruthy();
    expect(service.current()).toBeNull();
  });

  it('an e-mail that already has an account: told to sign in', async () => {
    await toCreate(async service => {
      await create(service, email, 'other');
      await service.signOut();
    });
    await fireEvent.changeText(
      screen.getByTestId('account-email'),
      'Sami@gmail.com',
    );
    await fireEvent.changeText(
      screen.getByTestId('account-password'),
      PASSWORD,
    );
    await fireEvent.press(screen.getByTestId('account-parents'));
    await fireEvent.press(screen.getByTestId('account-create-submit'));
    expect(
      await screen.findByText(i18n.t('account.create.errors.exists')),
    ).toBeTruthy();
    await fireEvent.press(screen.getByTestId('account-create-signin'));
    expect(screen.getByTestId('account-signin')).toBeTruthy();
  });

  it('back returns to the code, which is kept', async () => {
    await toCreate();
    await fireEvent.press(screen.getByTestId('account-back'));
    expect(screen.getByTestId('account-code-field').props.value).toBe(
      'K7QM-4XPR',
    );
  });
});

describe('«Compte activé»', () => {
  it('signed in: the code is used at once; then the locked exercise opens', async () => {
    const entry = CATALOG.find(e => e.result.ok);
    if (!entry?.result.ok) {
      throw new Error('no exercise in the catalog');
    }
    const onOpenExercise = jest.fn();
    const { service, onClose } = await open(
      'code',
      { exerciseId: entry.id, onOpenExercise },
      (s, store) => signedInHere(s, store),
    );
    expect(screen.getByText(i18n.t('account.code.textSignedIn'))).toBeTruthy();
    expect(screen.getByText(i18n.t('account.code.activate'))).toBeTruthy();
    await typeCode('P4RW9NJT');
    await fireEvent.press(screen.getByTestId('account-code-submit'));
    expect(await screen.findByTestId('account-done')).toBeTruthy();
    expect(screen.getByTestId('account-done-text')).toHaveTextContent(
      /31 juillet 2027/,
    );
    expect(await service.checkCode('P4RW9NJT', 'x')).toEqual({
      ok: false,
      reason: 'used',
    });
    await fireEvent.press(screen.getByTestId('account-done-open'));
    expect(onOpenExercise).toHaveBeenCalledWith(entry.id);
    await fireEvent.press(screen.getByTestId('account-done-home'));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe('«Se connecter»', () => {
  async function fill(identifier: string, password: string) {
    await fireEvent.changeText(screen.getByTestId('account-email'), identifier);
    await fireEvent.changeText(
      screen.getByTestId('account-password'),
      password,
    );
    await fireEvent.press(screen.getByTestId('account-signin-submit'));
  }

  it('a wrong password says so', async () => {
    const { onClose } = await open('signin', {}, async (service, store) => {
      await create(service, email, deviceId(store));
      await service.signOut();
    });
    await fill('sami@gmail.com', 'pas-le-bon');
    expect(
      await screen.findByText(i18n.t('account.signIn.wrong')),
    ).toBeTruthy();
    expect(onClose).not.toHaveBeenCalled();
  });

  it('open on another phone: asks first, then «Continuer ici» signs in', async () => {
    const onSignedIn = jest.fn();
    const { onClose, service } = await open(
      'signin',
      { onSignedIn },
      async s => {
        await create(s, email, 'other');
        await s.signOut();
      },
    );
    await fill('sami@gmail.com', PASSWORD);
    expect(await screen.findByTestId('account-other-device')).toBeTruthy();
    expect(screen.getByTestId('account-other-device').props.role).toBe(
      'alertdialog',
    );
    expect(screen.getByText(i18n.t('account.signIn.otherTitle'))).toBeTruthy();
    expect(onSignedIn).not.toHaveBeenCalled();

    await fireEvent.press(screen.getByTestId('account-other-device-confirm'));
    await waitFor(() => expect(onSignedIn).toHaveBeenCalledTimes(1));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(service.current()?.display).toBe('s•••@gmail.com');
  });

  it('«Annuler» keeps him here, signed out', async () => {
    const onSignedIn = jest.fn();
    await open('signin', { onSignedIn }, async s => {
      await create(s, email, 'other');
      await s.signOut();
    });
    await fill('sami@gmail.com', PASSWORD);
    await screen.findByTestId('account-other-device');
    await fireEvent.press(screen.getByTestId('account-other-device-cancel'));
    expect(screen.queryByTestId('account-other-device')).toBeNull();
    expect(onSignedIn).not.toHaveBeenCalled();
  });

  it('a pseudo signs in too, in any case', async () => {
    const onSignedIn = jest.fn();
    await open('signin', { onSignedIn }, async (s, store) => {
      await create(s, pseudo, deviceId(store));
      await s.signOut();
    });
    await fireEvent.press(screen.getByTestId('account-kind-pseudo'));
    await fireEvent.changeText(screen.getByTestId('account-pseudo'), 'ALI_23');
    await fireEvent.changeText(
      screen.getByTestId('account-password'),
      PASSWORD,
    );
    await fireEvent.press(screen.getByTestId('account-signin-submit'));
    await waitFor(() => expect(onSignedIn).toHaveBeenCalledTimes(1));
  });
});

describe('«Mot de passe oublié»', () => {
  it('e-mail: sends the link and says so', async () => {
    await open('signin');
    await fireEvent.press(screen.getByTestId('account-signin-forgot'));
    expect(screen.getByText(i18n.t('account.forgot.emailText'))).toBeTruthy();
    await fireEvent.changeText(
      screen.getByTestId('account-email'),
      'sami@gmail.com',
    );
    await fireEvent.press(screen.getByTestId('account-forgot-send'));
    expect(await screen.findByText(i18n.t('account.forgot.sent'))).toBeTruthy();
    await fireEvent.press(screen.getByTestId('account-back'));
    expect(screen.getByTestId('account-signin')).toBeTruthy();
  });

  it('pseudo: the team resets it', async () => {
    await open('forgot');
    await fireEvent.press(screen.getByTestId('account-kind-pseudo'));
    expect(screen.getByText(i18n.t('account.forgot.pseudoText'))).toBeTruthy();
    expect(screen.queryByTestId('account-forgot-send')).toBeNull();
  });
});

describe('the profile', () => {
  it('a guest: his open exercises, «J’ai un code» and «Se connecter»', async () => {
    const onErrors = jest.fn();
    await open('profile', { onErrors });
    expect(screen.getByTestId('account-profile-guest')).toBeTruthy();
    expect(screen.getByText(i18n.t('account.profile.guestTitle'))).toBeTruthy();
    expect(screen.getByTestId('account-profile-signin')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('account-profile-errors'));
    expect(onErrors).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByTestId('account-profile-code'));
    expect(screen.getByTestId('account-code')).toBeTruthy();
    await fireEvent.press(screen.getByTestId('account-back'));
    expect(screen.getByTestId('account-profile')).toBeTruthy();
  });

  it('«Mode nuit»: his choice is kept; without the restart module, it applies at the next launch', async () => {
    await open('profile');
    expect(screen.getByTestId('account-profile-night-switch')).toHaveProp(
      'value',
      false,
    );
    await fireEvent(
      screen.getByTestId('account-profile-night-switch'),
      'valueChange',
      true,
    );
    expect(appStore().getString('theme.night.v1')).toBe('on');
    expect(screen.getByTestId('account-profile-night-later')).toBeTruthy();
    await fireEvent(
      screen.getByTestId('account-profile-night-switch'),
      'valueChange',
      false,
    );
    expect(appStore().getString('theme.night.v1')).toBe('off');
  });

  it('after signing in: who he is and «Ce téléphone»; deleting asks first', async () => {
    const service = fakeAccountService(memoryStore());
    const store = memoryStore();
    await create(service, email, deviceId(store));
    await service.signOut();
    const onSignedIn = jest.fn();
    await render(
      <AccountProvider
        service={service}
        store={store}
        eventSink={{ append() {} }}
        gate
      >
        <ProfileHost onSignedIn={onSignedIn} />
      </AccountProvider>,
    );
    await fireEvent.press(screen.getByTestId('account-profile-signin'));
    await fireEvent.changeText(
      screen.getByTestId('account-email'),
      'sami@gmail.com',
    );
    await fireEvent.changeText(
      screen.getByTestId('account-password'),
      PASSWORD,
    );
    await fireEvent.press(screen.getByTestId('account-signin-submit'));
    expect(await screen.findByTestId('account-profile-account')).toBeTruthy();
    expect(onSignedIn).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('account-profile-display')).toHaveTextContent(
      's•••@gmail.com',
    );
    expect(screen.getByText(i18n.t('account.profile.device'))).toBeTruthy();
    expect(screen.getByText(i18n.t('account.profile.openPlan'))).toBeTruthy();

    await fireEvent.press(screen.getByTestId('account-profile-delete'));
    expect(screen.getByTestId('account-delete').props.role).toBe('alertdialog');
    expect(screen.getByText(i18n.t('account.profile.deleteText'))).toBeTruthy();
    expect(service.current()).not.toBeNull();
    await fireEvent.press(screen.getByTestId('account-delete-confirm'));
    expect(await screen.findByTestId('account-profile-guest')).toBeTruthy();
    expect(service.current()).toBeNull();
  });

  it('a full access shows its date; «Se déconnecter» makes him a guest', async () => {
    await open('profile', { onChangeClass: jest.fn() }, (service, store) =>
      signedInHere(service, store, 'M8VX-3KQD'),
    );
    await waitFor(() =>
      expect(screen.getByTestId('account-profile-access')).toHaveTextContent(
        /31 juillet 2027/,
      ),
    );
    expect(screen.getByText(i18n.t('account.profile.full'))).toBeTruthy();
    expect(screen.getByText(i18n.t('account.profile.afterEnd'))).toBeTruthy();
    expect(screen.queryByTestId('account-profile-code')).toBeNull();
    await fireEvent.press(screen.getByTestId('account-profile-signout'));
    expect(await screen.findByTestId('account-profile-guest')).toBeTruthy();
  });

  it('signing out while the start-up refresh is still waiting stays signed out', async () => {
    const server = fakeAccountService(memoryStore());
    const store = memoryStore();
    await signedInHere(server, store, 'M8VX-3KQD');
    // The server answers the refresh only when the test lets it.
    let answer = () => {};
    const held = new Promise<void>(r => {
      answer = r;
    });
    const service: AccountService = {
      ...server,
      refresh: async d => {
        const r = await server.refresh(d);
        await held;
        return r;
      },
    };
    await render(
      <AccountProvider
        service={service}
        store={store}
        eventSink={{ append() {} }}
        gate
      >
        <AccountFlow initial="profile" onClose={jest.fn()} />
      </AccountProvider>,
    );
    await fireEvent.press(screen.getByTestId('account-profile-signout'));
    expect(await screen.findByTestId('account-profile-guest')).toBeTruthy();
    await act(async () => {
      answer();
      await held;
    });
    expect(screen.getByTestId('account-profile-guest')).toBeTruthy();
    expect(screen.queryByTestId('account-profile-account')).toBeNull();
  });

  it('his class, as the home writes it, with «Changer»', async () => {
    saveStudentClass(appStore(), { year: '4s', section: 'mathematiques' });
    const onChangeClass = jest.fn();
    await open('profile', { onChangeClass });
    expect(screen.getByTestId('account-profile-class')).toHaveTextContent(
      'Bac · Mathématiques',
    );
    await fireEvent.press(screen.getByTestId('account-profile-change'));
    expect(onChangeClass).toHaveBeenCalledTimes(1);
  });
});
