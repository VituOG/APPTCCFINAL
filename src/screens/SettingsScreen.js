import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AnimatedBackground from '../components/AnimatedBackground';
import { colors } from '../theme/colors';
import { globalStyles } from '../theme/styles';

export default function SettingsScreen() {
  const handleAbout = () => {
    Alert.alert(
      'Sobre o PulseX',
      'PulseX v1.0.0\n\nOtimizador de dispositivo inteligente.\nMantém seu celular rápido e eficiente.\n\n© 2024 PulseX',
      [{ text: 'OK' }]
    );
  };

  return (
    <View style={styles.container}>
      <AnimatedBackground />
      <ScrollView 
        style={styles.scrollView}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={styles.title}>Configurações</Text>
          <Text style={styles.subtitle}>Preferências e informações</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Geral</Text>
          
          <TouchableOpacity style={styles.settingItem}>
            <Ionicons name="notifications" size={24} color={colors.primary} />
            <View style={styles.settingContent}>
              <Text style={styles.settingLabel}>Notificações</Text>
              <Text style={styles.settingDesc}>Alertas de otimização</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.settingItem}>
            <Ionicons name="time" size={24} color={colors.secondary} />
            <View style={styles.settingContent}>
              <Text style={styles.settingLabel}>Otimização Automática</Text>
              <Text style={styles.settingDesc}>Ativar limpeza automática</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Informações</Text>
          
          <TouchableOpacity 
            style={styles.settingItem}
            onPress={handleAbout}
          >
            <Ionicons name="information-circle" size={24} color={colors.tertiary} />
            <View style={styles.settingContent}>
              <Text style={styles.settingLabel}>Sobre</Text>
              <Text style={styles.settingDesc}>Versão e informações do app</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>

          <View style={styles.settingItem}>
            <Ionicons name="shield-checkmark" size={24} color={colors.success} />
            <View style={styles.settingContent}>
              <Text style={styles.settingLabel}>Privacidade</Text>
              <Text style={styles.settingDesc}>Seus dados estão seguros</Text>
            </View>
          </View>
        </View>

        <View style={styles.versionCard}>
          <Text style={styles.versionText}>PulseX v1.0.0</Text>
          <Text style={styles.versionSubtext}>Otimizador Inteligente</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingTop: 40,
    paddingBottom: 100,
    zIndex: 1,
  },
  header: {
    marginBottom: 32,
  },
  title: {
    ...globalStyles.title,
    marginBottom: 8,
  },
  subtitle: {
    ...globalStyles.subtitle,
  },
  section: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 16,
  },
  settingItem: {
    ...globalStyles.card,
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
  },
  settingContent: {
    flex: 1,
    marginLeft: 16,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  settingDesc: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  versionCard: {
    ...globalStyles.card,
    alignItems: 'center',
    padding: 24,
    marginTop: 20,
  },
  versionText: {
    fontSize: 18,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 4,
  },
  versionSubtext: {
    fontSize: 14,
    color: colors.textSecondary,
  },
});

