import { useState, useEffect, useCallback } from 'react';

interface UseTypewriterOptions {
  text: string;
  speed?: number;
  delay?: number;
  loop?: boolean;
  onComplete?: () => void;
}

export function useTypewriter({
  text,
  speed = 50,
  delay = 0,
  loop = false,
  onComplete,
}: UseTypewriterOptions) {
  const [displayText, setDisplayText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [index, setIndex] = useState(0);

  const reset = useCallback(() => {
    setDisplayText('');
    setIndex(0);
    setIsTyping(false);
  }, []);

  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;

    if (delay > 0 && index === 0) {
      timeout = setTimeout(() => {
        setIsTyping(true);
      }, delay);
      return () => clearTimeout(timeout);
    }

    if (index === 0 && delay === 0) {
      setIsTyping(true);
    }

    if (isTyping && index < text.length) {
      timeout = setTimeout(() => {
        setDisplayText(prev => prev + text[index]);
        setIndex(prev => prev + 1);
      }, speed);
    } else if (isTyping && index >= text.length) {
      setIsTyping(false);
      onComplete?.();

      if (loop) {
        timeout = setTimeout(() => {
          reset();
        }, 2000);
      }
    }

    return () => clearTimeout(timeout);
  }, [index, isTyping, text, speed, delay, loop, onComplete, reset]);

  return { displayText, isTyping, reset };
}
