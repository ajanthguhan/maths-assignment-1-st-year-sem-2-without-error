'use client';

import { useState, useEffect, useCallback } from 'react';

interface TypingEffectProps {
  texts: string[];
  speed?: number;
  deleteSpeed?: number;
  pauseDuration?: number;
  className?: string;
  cursorClassName?: string;
}

export default function TypingEffect({
  texts,
  speed = 80,
  deleteSpeed = 40,
  pauseDuration = 2000,
  className = '',
  cursorClassName = '',
}: TypingEffectProps) {
  const [displayText, setDisplayText] = useState('');
  const [textIndex, setTextIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  const tick = useCallback(() => {
    const currentText = texts[textIndex];

    if (isPaused) return;

    if (!isDeleting) {
      // Typing forward
      if (charIndex < currentText.length) {
        setDisplayText(currentText.slice(0, charIndex + 1));
        setCharIndex((c) => c + 1);
        return speed;
      }
      // Finished typing - pause then delete
      setIsPaused(true);
      setTimeout(() => {
        setIsPaused(false);
        setIsDeleting(true);
      }, pauseDuration);
      return pauseDuration + 50;
    } else {
      // Deleting
      if (charIndex > 0) {
        setDisplayText(currentText.slice(0, charIndex - 1));
        setCharIndex((c) => c - 1);
        return deleteSpeed;
      }
      // Finished deleting - move to next text
      setIsDeleting(false);
      setTextIndex((idx) => (idx + 1) % texts.length);
      return 400;
    }
  }, [texts, textIndex, charIndex, isDeleting, isPaused, speed, deleteSpeed, pauseDuration]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      const nextDelay = tick();
      if (nextDelay && nextDelay !== pauseDuration + 50) {
        // Use the returned delay for next tick
      }
    }, isDeleting ? deleteSpeed : (charIndex >= texts[textIndex]?.length ? pauseDuration : speed));

    return () => clearTimeout(timeout);
  }, [tick, isDeleting, deleteSpeed, charIndex, textIndex, texts, speed, pauseDuration]);

  return (
    <span className={className}>
      {displayText}
      <span className={`typing-cursor ${cursorClassName}`} />
    </span>
  );
}
