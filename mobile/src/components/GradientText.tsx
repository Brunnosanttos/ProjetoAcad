import React, { useRef } from 'react';
import { Platform } from 'react-native';
import Svg, { Defs, LinearGradient as SvgGradient, Stop, Text as SvgText } from 'react-native-svg';

interface GradientTextProps {
  children: string;
  fontSize: number;
  width?: number;
  align?: 'left' | 'center' | 'right';
  letterSpacing?: number;
}

let counter = 0;

export default function GradientText({ children, fontSize, width = 300, align = 'left', letterSpacing }: GradientTextProps) {
  const gradId = useRef(`gt-${++counter}`).current;

  const fontFamily = Platform.OS === 'ios' ? 'System' : 'sans-serif';
  const fontWeight = '900';

  const anchorMap = { left: 'start', center: 'middle', right: 'end' } as const;
  const xMap = { left: '0%', center: '50%', right: '100%' };

  const computedLetterSpacing = letterSpacing ?? fontSize * -0.025;

  return (
    <Svg height={fontSize + 12} width={width}>
      <Defs>
        <SvgGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
          <Stop offset="0%" stopColor="#3b82f6" />
          <Stop offset="100%" stopColor="#10b981" />
        </SvgGradient>
      </Defs>
      <SvgText
        fill={`url(#${gradId})`}
        fontSize={fontSize}
        fontWeight={fontWeight}
        fontFamily={fontFamily}
        letterSpacing={computedLetterSpacing}
        x={xMap[align]}
        y={fontSize}
        textAnchor={anchorMap[align]}
      >
        {children}
      </SvgText>
    </Svg>
  );
}
