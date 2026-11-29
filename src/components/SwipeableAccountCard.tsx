import React, { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Pressable,
  Animated,
  PanResponder,
} from 'react-native';
import { Trash2, Edit3, Eye, EyeOff, Copy, Check } from 'lucide-react-native';
import { Colors, Radius } from '../constants/theme';
import { BrandIcon } from './BrandIcon';
import { Account } from '../types';

interface SwipeableAccountCardProps {
  account: Account;
  index: number;
  totalItems: number;
  onPress: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onCopy: () => void;
  onDragStart?: (index: number) => void;
  onDragMove?: (dy: number) => void;
  onDragEnd?: () => void;
  shiftY?: Animated.Value;
  isCopied: boolean;
}

const SWIPE_THRESHOLD = 60;
const ACTION_WIDTH = 76;

export const SwipeableAccountCard: React.FC<SwipeableAccountCardProps> = ({
  account,
  index,
  totalItems,
  onPress,
  onEdit,
  onDelete,
  onCopy,
  onDragStart,
  onDragMove,
  onDragEnd,
  shiftY,
  isCopied,
}) => {
  const pan = useRef(new Animated.Value(0)).current;
  const dragY = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const fallbackZero = useRef(new Animated.Value(0)).current;
  const activeShiftY = shiftY || fallbackZero;
  const cardTranslateY = Animated.add(dragY, activeShiftY);

  const [isOpen, setIsOpen] = useState<'left' | 'right' | false>(false);
  const [isPeeking, setIsPeeking] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const primaryField = account.fields && account.fields.length > 0 ? account.fields[0] : null;

  // Menyimpan referensi callback terbaru agar tidak stale closure
  const propsRef = useRef({
    index,
    onPress,
    onDragStart,
    onDragMove,
    onDragEnd,
  });
  propsRef.current = {
    index,
    onPress,
    onDragStart,
    onDragMove,
    onDragEnd,
  };

  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isDragActiveRef = useRef(false);
  const isSwipeActiveRef = useRef(false);
  const currentGestureDyRef = useRef(0);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onStartShouldSetPanResponderCapture: () => false,

      onMoveShouldSetPanResponder: (_, gestureState) => {
        if (isDragActiveRef.current) return true;
        return Math.abs(gestureState.dx) > 6 || Math.abs(gestureState.dy) > 6;
      },
      onMoveShouldSetPanResponderCapture: () => false,

      onPanResponderGrant: () => {
        isDragActiveRef.current = false;
        isSwipeActiveRef.current = false;
        currentGestureDyRef.current = 0;
        dragY.setValue(0);
        pan.setValue(0);

        if (longPressTimerRef.current) {
          clearTimeout(longPressTimerRef.current);
        }

        // Tahan 220ms untuk mulai geser urutan (drag & drop reorder)
        longPressTimerRef.current = setTimeout(() => {
          isDragActiveRef.current = true;
          // Inisialisasi dragY tepat di posisi pergeseran jari saat timer tembus
          dragY.setValue(currentGestureDyRef.current);
          pan.setValue(0);
          setIsOpen(false);
          setIsDragging(true);

          Animated.spring(scaleAnim, {
            toValue: 1.03,
            useNativeDriver: true,
            friction: 6,
          }).start();

          if (propsRef.current.onDragStart) {
            propsRef.current.onDragStart(propsRef.current.index);
          }
          if (propsRef.current.onDragMove && currentGestureDyRef.current !== 0) {
            propsRef.current.onDragMove(currentGestureDyRef.current);
          }
        }, 220);
      },

      onPanResponderMove: (_, gestureState) => {
        currentGestureDyRef.current = gestureState.dy;

        // Jika mode drag aktif: pindahkan kartu vertikal dan kirimkan dy ke induk
        if (isDragActiveRef.current) {
          dragY.setValue(gestureState.dy);
          if (propsRef.current.onDragMove) {
            propsRef.current.onDragMove(gestureState.dy);
          }
          return;
        }

        const absX = Math.abs(gestureState.dx);
        const absY = Math.abs(gestureState.dy);

        // Jika jari bergerak sebelum 220ms tercapai, batalkan mode tahan
        if (absX > 8 || absY > 8) {
          if (longPressTimerRef.current) {
            clearTimeout(longPressTimerRef.current);
            longPressTimerRef.current = null;
          }
        }

        // Jika dominan horizontal: gestur swipe kartu untuk tombol Edit / Hapus
        if (absX > 8 && absX > absY) {
          isSwipeActiveRef.current = true;
          if (gestureState.dx > ACTION_WIDTH + 20) {
            pan.setValue(ACTION_WIDTH + (gestureState.dx - ACTION_WIDTH) * 0.2);
          } else if (gestureState.dx < -(ACTION_WIDTH + 20)) {
            pan.setValue(-ACTION_WIDTH + (gestureState.dx + ACTION_WIDTH) * 0.2);
          } else {
            pan.setValue(gestureState.dx);
          }
        }
      },

      onPanResponderTerminationRequest: () => {
        // Larang ScrollView mencuri responder jika drag reorder sedang aktif
        return !isDragActiveRef.current;
      },

      onPanResponderRelease: (_, gestureState) => {
        if (longPressTimerRef.current) {
          clearTimeout(longPressTimerRef.current);
          longPressTimerRef.current = null;
        }

        if (isDragActiveRef.current) {
          if (propsRef.current.onDragEnd) {
            propsRef.current.onDragEnd();
          }

          Animated.spring(dragY, {
            toValue: 0,
            useNativeDriver: true,
            bounciness: 4,
          }).start();

          Animated.spring(scaleAnim, {
            toValue: 1,
            useNativeDriver: true,
            friction: 6,
          }).start();

          isDragActiveRef.current = false;
          setIsDragging(false);
          return;
        }

        if (isSwipeActiveRef.current) {
          if (gestureState.dx > SWIPE_THRESHOLD) {
            // Swiped right -> snap open left delete action
            Animated.spring(pan, {
              toValue: ACTION_WIDTH,
              useNativeDriver: true,
              bounciness: 4,
            }).start();
            setIsOpen('left');
          } else if (gestureState.dx < -SWIPE_THRESHOLD) {
            // Swiped left -> snap open right edit action
            Animated.spring(pan, {
              toValue: -ACTION_WIDTH,
              useNativeDriver: true,
              bounciness: 4,
            }).start();
            setIsOpen('right');
          } else {
            closeSwipe();
          }
          isSwipeActiveRef.current = false;
          return;
        }

        // Tap kartu (klik buka detail) jika gerakan sangat minim
        const absX = Math.abs(gestureState.dx);
        const absY = Math.abs(gestureState.dy);
        if (absX < 8 && absY < 8) {
          if (isOpen) {
            closeSwipe();
          } else {
            propsRef.current.onPress();
          }
        }
      },

      onPanResponderTerminate: () => {
        if (longPressTimerRef.current) {
          clearTimeout(longPressTimerRef.current);
          longPressTimerRef.current = null;
        }

        if (isDragActiveRef.current) {
          if (propsRef.current.onDragEnd) {
            propsRef.current.onDragEnd();
          }
          Animated.spring(dragY, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
          Animated.spring(scaleAnim, {
            toValue: 1,
            useNativeDriver: true,
          }).start();
          isDragActiveRef.current = false;
          setIsDragging(false);
        } else {
          closeSwipe();
        }
      },
    })
  ).current;

  const closeSwipe = () => {
    Animated.spring(pan, {
      toValue: 0,
      useNativeDriver: true,
      bounciness: 4,
    }).start();
    setIsOpen(false);
  };

  const displaySecret = () => {
    if (!primaryField || !primaryField.value) return '••••••••';
    if (isPeeking) {
      return primaryField.value;
    }
    return '••••••••';
  };

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [
            { translateY: cardTranslateY },
            { scale: scaleAnim },
          ],
          zIndex: isDragging ? 999 : 1,
          elevation: isDragging ? 12 : 0,
        },
      ]}
    >
      {/* Behind Left: Hapus Button (revealed by swiping right) - Sembunyikan saat sedang drag */}
      {!isDragging && (
        <Animated.View style={styles.leftActionContainer}>
          <TouchableOpacity
            style={styles.deleteActionBtn}
            onPress={() => {
              closeSwipe();
              onDelete();
            }}
            activeOpacity={0.8}
          >
            <Trash2 size={22} color={Colors.paperWhite} />
            <Text style={styles.actionBtnText}>Hapus</Text>
          </TouchableOpacity>
        </Animated.View>
      )}

      {/* Behind Right: Edit Button (revealed by swiping left) - Sembunyikan saat sedang drag */}
      {!isDragging && (
        <Animated.View style={styles.rightActionContainer}>
          <TouchableOpacity
            style={styles.editActionBtn}
            onPress={() => {
              closeSwipe();
              onEdit();
            }}
            activeOpacity={0.8}
          >
            <Edit3 size={22} color={Colors.paperWhite} />
            <Text style={styles.actionBtnText}>Edit</Text>
          </TouchableOpacity>
        </Animated.View>
      )}

      {/* Front Foreground Card */}
      <Animated.View
        style={[
          styles.frontCard,
          isDragging && styles.frontCardDragging,
          {
            transform: [{ translateX: pan }],
          },
        ]}
      >
        <View style={styles.cardInner}>
          {/* Bagian Utama Kartu (Menerima PanResponder untuk Tap, Swipe, dan Hold-to-Drag) */}
          <View
            style={styles.cardContent}
            {...panResponder.panHandlers}
          >
            <BrandIcon
              name={account.icon || account.name}
              color={account.color}
              backgroundColor={`${account.color}15`}
              size={24}
              boxSize={48}
            />

            <View style={styles.accountDetails}>
              <Text style={styles.accountName} numberOfLines={1}>
                {account.name}
              </Text>

              <View style={styles.maskedRow}>
                <Text
                  style={[
                    styles.maskedText,
                    isPeeking && styles.peekingText,
                  ]}
                  numberOfLines={1}
                >
                  {displaySecret()}
                </Text>
              </View>
            </View>
          </View>

          {/* Action Icons: Hold Eye to Peek, Tap to Copy */}
          <View style={styles.cardActions}>
            <Pressable
              style={({ pressed }) => [
                styles.iconBtn,
                pressed && styles.iconBtnPressed,
              ]}
              onPressIn={() => setIsPeeking(true)}
              onPressOut={() => setIsPeeking(false)}
              onTouchCancel={() => setIsPeeking(false)}
              hitSlop={{ top: 14, bottom: 14, left: 10, right: 10 }}
            >
              {isPeeking ? (
                <Eye size={22} color={Colors.eagerGreen} strokeWidth={2.5} />
              ) : (
                <EyeOff size={22} color={Colors.pencilGray} strokeWidth={2} />
              )}
            </Pressable>

            <TouchableOpacity
              style={styles.iconBtn}
              onPress={onCopy}
              hitSlop={{ top: 14, bottom: 14, left: 10, right: 14 }}
              activeOpacity={0.7}
            >
              {isCopied ? (
                <Check size={22} color={Colors.eagerGreen} strokeWidth={2.5} />
              ) : (
                <Copy size={22} color={Colors.sparkBlue} />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Animated.View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    marginBottom: 12,
    borderRadius: Radius.button,
    overflow: 'visible',
  },
  leftActionContainer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    width: ACTION_WIDTH,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ff4b4b',
    borderRadius: Radius.button,
    zIndex: 1,
  },
  deleteActionBtn: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rightActionContainer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    right: 0,
    width: ACTION_WIDTH,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.sparkBlue,
    borderRadius: Radius.button,
    zIndex: 1,
  },
  editActionBtn: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionBtnText: {
    color: Colors.paperWhite,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
  },
  frontCard: {
    backgroundColor: Colors.paperWhite,
    borderWidth: 1.5,
    borderColor: Colors.borderLight,
    borderRadius: Radius.button,
    zIndex: 2,
  },
  frontCardDragging: {
    borderColor: Colors.eagerGreen,
    borderWidth: 1.5,
    shadowColor: Colors.charcoal,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 10,
  },
  cardInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 14,
    paddingRight: 8,
    paddingVertical: 12,
  },
  cardContent: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  accountDetails: {
    flex: 1,
    marginLeft: 14,
    marginRight: 8,
  },
  accountName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.charcoal,
  },
  maskedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  maskedText: {
    fontSize: 15,
    color: Colors.pencilGray,
    fontWeight: '600',
    letterSpacing: 2,
  },
  peekingText: {
    color: Colors.nightInk,
    letterSpacing: 0.5,
    fontWeight: '700',
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconBtn: {
    padding: 6,
  },
  iconBtnPressed: {
    opacity: 0.7,
    transform: [{ scale: 0.92 }],
  },
});
