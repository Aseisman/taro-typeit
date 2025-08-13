import React, { useEffect, useRef, useState } from 'react';
import { View, Text } from '@tarojs/components';

interface TypeItProps {
  strings: (string | JSX.Element)[];
  speed?: number;
  deleteSpeed?: number;
  breakDelay?: number;
  loop?: boolean;
  cursor?: boolean;
  keepAll?: boolean;
  deleteMode?: boolean;
  startDelay?: number;
  onStringComplete?: (index: number) => void;
  onComplete?: () => void;
}

const TypeIt: React.FC<TypeItProps> = ({
  strings,
  speed = 100,
  deleteSpeed = 50,
  breakDelay = 1000,
  loop = false,
  cursor = true,
  keepAll = true,
  deleteMode = false,
  startDelay = 0,
  onStringComplete,
  onComplete,
}) => {
  const [displayText, setDisplayText] = useState<(string | JSX.Element)[]>(
    keepAll ? Array(strings.length).fill('') : ['']
  );
  const [currentStringIndex, setCurrentStringIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [showCursor, setShowCursor] = useState(true);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const cursorIntervalRef = useRef<NodeJS.Timeout | null>(null);

  const getCurrentString = () => strings[currentStringIndex];

  // 光标闪烁
  useEffect(() => {
    if (!cursor) return;
    cursorIntervalRef.current = setInterval(() => {
      setShowCursor(prev => !prev);
    }, 500); // 500ms闪烁
    return () => {
      if (cursorIntervalRef.current) clearInterval(cursorIntervalRef.current);
    };
  }, [cursor]);

  useEffect(() => {
    if (isFinished) return;

    const current = getCurrentString();

    timeoutRef.current = setTimeout(
      () => {
        if (typeof current === 'string') {
          if (!isDeleting) {
            const textToShow = current.slice(0, charIndex + 1);

            setDisplayText(prev => {
              if (keepAll) {
                const newDisplay = [...prev];
                newDisplay[currentStringIndex] = textToShow;
                return newDisplay;
              } else {
                return [textToShow];
              }
            });

            setCharIndex(charIndex + 1);

            if (charIndex + 1 === current.length) {
              onStringComplete?.(currentStringIndex);

              if (deleteMode) {
                setTimeout(() => setIsDeleting(true), breakDelay);
              } else {
                const isLastString = currentStringIndex === strings.length - 1;
                if (isLastString) {
                  if (loop) {
                    setDisplayText(
                      keepAll ? Array(strings.length).fill('') : ['']
                    );
                    setCurrentStringIndex(0);
                    setCharIndex(0);
                  } else {
                    setIsFinished(true);
                    onComplete?.();
                  }
                } else {
                  setTimeout(() => {
                    setCurrentStringIndex(prev => prev + 1);
                    setCharIndex(0);
                  }, breakDelay);
                }
              }
            }
          } else {
            const textToShow = current.slice(0, charIndex - 1);
            setDisplayText(prev => {
              if (keepAll) {
                const newDisplay = [...prev];
                newDisplay[currentStringIndex] = textToShow;
                return newDisplay;
              } else {
                return [textToShow];
              }
            });

            setCharIndex(charIndex - 1);

            if (charIndex - 1 === 0) {
              setIsDeleting(false);
              const isLastString = currentStringIndex === strings.length - 1;
              if (isLastString) {
                if (loop) {
                  setDisplayText(
                    keepAll ? Array(strings.length).fill('') : ['']
                  );
                  setCurrentStringIndex(0);
                  setCharIndex(0);
                } else {
                  setIsFinished(true);
                  onComplete?.();
                }
              } else {
                setCurrentStringIndex(prev => prev + 1);
                setCharIndex(0);
              }
            }
          }
        } else {
          // JSX
          setDisplayText(prev => {
            if (keepAll) {
              const newDisplay = [...prev];
              newDisplay[currentStringIndex] = current;
              return newDisplay;
            } else {
              return [current];
            }
          });

          onStringComplete?.(currentStringIndex);

          const isLastString = currentStringIndex === strings.length - 1;
          if (isLastString) {
            if (loop) {
              setDisplayText(keepAll ? Array(strings.length).fill('') : ['']);
              setCurrentStringIndex(0);
              setCharIndex(0);
            } else {
              setIsFinished(true);
              onComplete?.();
            }
          } else {
            setTimeout(() => {
              setCurrentStringIndex(prev => prev + 1);
              setCharIndex(0);
            }, breakDelay);
          }
        }
      },
      charIndex === 0 && startDelay > 0
        ? startDelay
        : isDeleting
          ? deleteSpeed
          : speed
    );

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [
    charIndex,
    currentStringIndex,
    isDeleting,
    strings,
    speed,
    deleteSpeed,
    breakDelay,
    loop,
    keepAll,
    deleteMode,
    startDelay,
    isFinished,
    onComplete,
    onStringComplete,
  ]);

  return (
    <View>
      {displayText.map((line, idx) => (
        <View key={idx} style={{ marginBottom: 4 }}>
          {typeof line === 'string' ? (
            <Text>
              {line}
              {cursor && idx === currentStringIndex && !isFinished && showCursor
                ? '|'
                : ''}
            </Text>
          ) : (
            line
          )}
        </View>
      ))}
    </View>
  );
};

export default TypeIt;
