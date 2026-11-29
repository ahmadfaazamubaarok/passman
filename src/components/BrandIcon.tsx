import React from 'react';
import { View, StyleSheet } from 'react-native';
import {
  Landmark,
  Globe,
  Github,
  Music,
  Film,
  Wifi,
  ShoppingBag,
  MessageSquare,
  Key,
  Shield,
  Star,
  Lock,
  Mail,
  Zap,
  HelpCircle,
} from 'lucide-react-native';
import { Radius } from '../constants/theme';

interface BrandIconProps {
  name: string;
  color?: string;
  backgroundColor?: string;
  size?: number;
  boxSize?: number;
}

export const BrandIcon: React.FC<BrandIconProps> = ({
  name,
  color = '#4b4b4b',
  backgroundColor = '#f7f7f7',
  size = 20,
  boxSize = 40,
}) => {
  const renderIcon = () => {
    const iconProps = { size, color };
    switch (name.toLowerCase()) {
      case 'bank':
      case 'landmark':
        return <Landmark {...iconProps} />;
      case 'google':
      case 'globe':
        return <Globe {...iconProps} />;
      case 'github':
        return <Github {...iconProps} />;
      case 'spotify':
      case 'music':
        return <Music {...iconProps} />;
      case 'netflix':
      case 'film':
        return <Film {...iconProps} />;
      case 'wifi':
        return <Wifi {...iconProps} />;
      case 'amazon':
      case 'shopping-bag':
      case 'bag':
        return <ShoppingBag {...iconProps} />;
      case 'discord':
      case 'chat':
      case 'message-square':
        return <MessageSquare {...iconProps} />;
      case 'key':
        return <Key {...iconProps} />;
      case 'shield':
        return <Shield {...iconProps} />;
      case 'star':
        return <Star {...iconProps} />;
      case 'lock':
        return <Lock {...iconProps} />;
      case 'mail':
        return <Mail {...iconProps} />;
      case 'zap':
        return <Zap {...iconProps} />;
      default:
        return <HelpCircle {...iconProps} />;
    }
  };

  return (
    <View
      style={[
        styles.container,
        {
          width: boxSize,
          height: boxSize,
          backgroundColor,
          borderRadius: Radius.sm,
        },
      ]}
    >
      {renderIcon()}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
  },
});
