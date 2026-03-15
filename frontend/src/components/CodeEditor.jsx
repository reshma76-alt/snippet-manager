/**
 * Syntax-highlighting code editor using CodeMirror 6
 * Supports JavaScript, Python, Java, C++
 */
import { useMemo } from 'react';
import CodeMirror from '@uiw/react-codemirror';
import { oneDark } from '@codemirror/theme-one-dark';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { java } from '@codemirror/lang-java';
import { cpp } from '@codemirror/lang-cpp';
import { useTheme } from '../context/ThemeContext';

const langMap = {
  javascript: javascript,
  python: python,
  java: java,
  cpp: cpp,
  c: cpp,
};

export default function CodeEditor({ value, onChange, language = 'javascript', readOnly = false }) {
  const theme = useTheme();
  const extensions = useMemo(() => {
    const lang = langMap[language?.toLowerCase()] || javascript;
    return [lang()];
  }, [language]);

  const editorTheme = theme === 'dark' ? [oneDark] : [];

  return (
    <CodeMirror
      value={value}
      height="300px"
      extensions={extensions}
      onChange={onChange}
      theme={editorTheme}
      readOnly={readOnly}
      basicSetup={{
        lineNumbers: true,
        foldGutter: true,
        highlightActiveLine: !readOnly,
      }}
    />
  );
}
