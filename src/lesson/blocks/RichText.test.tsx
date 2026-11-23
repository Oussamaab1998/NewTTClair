/**
 * An Arabic sentence with isolated French runs: a run that is only a Greek
 * name (α, φ′) is drawn in the maths face, italic (in the bold UI face «α»
 * reads as an «a»); every other French run keeps the paragraph's face.
 */
import React from 'react';
import { StyleSheet } from 'react-native';
import { render, screen } from '@testing-library/react-native';

import { theme } from '../../theme';
import { RichText } from './RichText';

const styleOf = (text: string) =>
  StyleSheet.flatten(screen.getByText(text, { exact: false }).props.style);

describe('RichText: Greek names in a sentence', () => {
  it('α alone is drawn in the maths face, italic', async () => {
    await render(
      <RichText runs={[{ ar: 'اكتب التأطير متاع ' }, { fr: 'α' }, { ar: '.' }]} />,
    );
    expect(styleOf('α')).toMatchObject({
      fontFamily: theme.font.family.math.family,
      fontStyle: 'italic',
    });
  });

  it('φ′ too; a French word keeps the paragraph face', async () => {
    await render(
      <RichText
        runs={[
          { ar: 'نحسبو ' },
          { fr: 'φ′' },
          { ar: ' و ' },
          { fr: 'la limite' },
        ]}
      />,
    );
    expect(styleOf('φ′').fontFamily).toBe(theme.font.family.math.family);
    expect(styleOf('la limite').fontFamily).toBeUndefined();
  });
});
