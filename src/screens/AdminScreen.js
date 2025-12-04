import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { signOut } from 'firebase/auth';
import { auth } from '../config/firebase';
import { useNavigation } from '@react-navigation/native';
import AnimatedBackground from '../components/AnimatedBackground';
import { colors } from '../theme/colors';
import { globalStyles } from '../theme/styles';

export default function AdminScreen() {
  const navigation = useNavigation();

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigation.replace('Login');
    } catch (error) {
      // Logout error handled silently
    }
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
          <View style={styles.adminBadge}>
            <Ionicons name="shield" size={24} color={colors.textWhite} />
          </View>
          <Text style={styles.title}>Painel Administrativo</Text>
          <Text style={styles.subtitle}>PulseX Admin</Text>
        </View>

        <View style={styles.adminCard}>
          <Ionicons name="person-circle" size={32} color={colors.primary} />
          <Text style={styles.adminTitle}>Bem-vindo, Administrador!</Text>
          <Text style={styles.adminEmail}>{auth.currentUser?.email}</Text>
        </View>

        <View style={styles.statsGrid}>
          <View style={styles.statBox}>
            <Ionicons name="people" size={28} color={colors.primary} />
            <Text style={styles.statNumber}>1,234</Text>
            <Text style={styles.statLabel}>Usuários</Text>
          </View>
          <View style={styles.statBox}>
            <Ionicons name="analytics" size={28} color={colors.secondary} />
            <Text style={styles.statNumber}>98%</Text>
            <Text style={styles.statLabel}>Uptime</Text>
          </View>
          <View style={styles.statBox}>
            <Ionicons name="server" size={28} color={colors.tertiary} />
            <Text style={styles.statNumber}>24/7</Text>
            <Text style={styles.statLabel}>Ativo</Text>
          </View>
        </View>

        <View style={styles.actionsGrid}>
          <TouchableOpacity style={styles.actionBox}>
            <Ionicons name="settings" size={24} color={colors.textWhite} />
            <Text style={styles.actionLabel}>Configurações</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionBox}>
            <Ionicons name="stats-chart" size={24} color={colors.textWhite} />
            <Text style={styles.actionLabel}>Relatórios</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <Ionicons name="log-out" size={20} color={colors.textWhite} />
          <Text style={styles.logoutButtonText}>Sair do Painel</Text>
        </TouchableOpacity>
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
    alignItems: 'center',
    marginBottom: 32,
  },
  adminBadge: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.admin,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    borderWidth: 3,
    borderColor: colors.primary,
  },
  title: {
    ...globalStyles.title,
    marginBottom: 8,
  },
  subtitle: {
    ...globalStyles.subtitle,
  },
  adminCard: {
    ...globalStyles.cardElevated,
    alignItems: 'center',
    padding: 24,
    marginBottom: 24,
    backgroundColor: colors.primary,
    borderColor: colors.primaryLight,
  },
  adminTitle: {
    ...globalStyles.cardTitle,
    color: colors.textWhite,
    marginTop: 16,
    marginBottom: 8,
  },
  adminEmail: {
    ...globalStyles.cardText,
    color: colors.textSecondary,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 24,
    gap: 12,
  },
  statBox: {
    ...globalStyles.card,
    flex: 1,
    alignItems: 'center',
    padding: 16,
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.textPrimary,
    marginTop: 8,
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '500',
  },
  actionsGrid: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 24,
  },
  actionBox: {
    ...globalStyles.card,
    flex: 1,
    alignItems: 'center',
    padding: 20,
    backgroundColor: colors.secondary,
    borderColor: colors.secondaryLight,
  },
  actionLabel: {
    fontSize: 14,
    color: colors.textWhite,
    fontWeight: '600',
    marginTop: 8,
  },
  logoutButton: {
    ...globalStyles.button,
    ...globalStyles.buttonDanger,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    marginTop: 20,
  },
  logoutButtonText: {
    ...globalStyles.buttonText,
  },
});

