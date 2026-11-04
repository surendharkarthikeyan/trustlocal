import React from 'react';
import { StyleSheet, View } from 'react-native';

interface PaginationDotsProps {
  total: number;
  activeIndex: number;
  align?: 'flex-start' | 'center';
}

export function PaginationDots({ total, activeIndex, align = 'flex-start' }: PaginationDotsProps) {
  return (
    <View style={[styles.container, align === 'center' ? styles.centerAlign : styles.startAlign]}>
      {Array.from({ length: total }, (_, index) => {
        const isActive = index === activeIndex;
        return (
          <View
            key={`dot-${index}`}
            style={[
              styles.dot,
              isActive ? styles.activeDot : styles.inactiveDot,
            ]}
          />
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  startAlign: {
    justifyContent: 'flex-start',
  },
  centerAlign: {
    justifyContent: 'center',
  },
  dot: {
    height: 8,
    borderRadius: 4,
    marginHorizontal: 3,
  },
  activeDot: {
    width: 22,
    backgroundColor: '#2563eb',
  },
  inactiveDot: {
    width: 8,
    backgroundColor: '#c7d2fe',
    opacity: 0.8,
  },
});

