/**
 * A bac paper's wording in one WebView (C4, D117): French paragraphs with
 * their formulas drawn inline by KaTeX (renderWordingDocument). French only,
 * left to right: never an Arabic sentence. It sizes itself to its page.
 */
import React, { useMemo, useState } from 'react';
import { StyleSheet } from 'react-native';
import { WebView, type WebViewMessageEvent } from 'react-native-webview';

import { theme } from '../../theme';
import { renderWordingDocument } from './katexHtml';

interface Props {
  lines: readonly string[];
  fontSize?: number;
  color?: string;
  testID?: string;
}

export function KatexWording({
  lines,
  fontSize = theme.font.size.body,
  color = theme.color.ink,
  testID,
}: Props) {
  const html = useMemo(
    () => renderWordingDocument(lines, { fontSize, color }),
    [lines, fontSize, color],
  );
  const [height, setHeight] = useState(
    fontSize * theme.katex.initialHeightRatio * Math.max(1, lines.length),
  );
  const onMessage = (e: WebViewMessageEvent) => {
    try {
      const msg = JSON.parse(e.nativeEvent.data) as {
        type?: string;
        height?: number;
      };
      if (msg.type === 'ready' && typeof msg.height === 'number') {
        setHeight(msg.height);
      }
    } catch {
      // A bad message keeps the guessed height.
    }
  };
  return (
    <WebView
      testID={testID}
      source={{ html }}
      originWhitelist={['about:blank']}
      onShouldStartLoadWithRequest={req => req.url === 'about:blank'}
      onMessage={onMessage}
      scrollEnabled={false}
      javaScriptEnabled
      allowFileAccess={false}
      setSupportMultipleWindows={false}
      containerStyle={styles.container}
      style={[styles.webview, { height }]}
    />
  );
}

const styles = StyleSheet.create({
  container: { alignSelf: 'stretch' },
  webview: { backgroundColor: 'transparent' },
});
