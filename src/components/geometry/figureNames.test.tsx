/**
 * A tap on the figure writes a name on the line being typed (pack G1,
 * figureNames.ts → the worksheet): letters as symbols, a line in its
 * parentheses; a readonly worksheet does not listen; with no worksheet the
 * canvas is told nothing went.
 */
import React from 'react';
import { act, fireEvent, render, screen } from '@testing-library/react-native';

import '../../i18n';
import { figureNameNodes } from '../../lesson/worksheet/figureName';
import { Worksheet } from '../../lesson/worksheet/Worksheet';
import { sendFigureName } from './figureNames';

function sheet(onSubmit: (raw: string) => void, readonly = false) {
  return render(
    <Worksheet
      step={{ id: 's', label: { fr: 'calcul' } }}
      prompt={null}
      lines={[]}
      tiles={[]}
      scaffold={null}
      readonly={readonly}
      onSubmit={raw => onSubmit(raw)}
    />,
  );
}

describe('figure names on the line', () => {
  it('the nodes: letters as symbols, a line in its parentheses', () => {
    expect(figureNameNodes('BD')).toEqual([
      { k: 'sym', v: 'B' },
      { k: 'sym', v: 'D' },
    ]);
    expect(figureNameNodes('(AD)')).toEqual([{ k: 'group', body: [{ k: 'sym', v: 'A' }, { k: 'sym', v: 'D' }] }]);
  });

  it('the open worksheet writes the tapped names where the cursor is', async () => {
    const sent: string[] = [];
    await sheet(raw => sent.push(raw));
    let ok = false;
    await act(async () => {
      ok = sendFigureName('BD');
    });
    expect(ok).toBe(true);
    await fireEvent.press(screen.getByTestId('worksheet-submit'));
    expect(sent).toEqual(['BD']);
  });

  it('nobody listening: nothing sent', async () => {
    const r = await sheet(() => undefined, true);
    expect(sendFigureName('O')).toBe(false);
    r.unmount();
    expect(sendFigureName('O')).toBe(false);
  });
});
