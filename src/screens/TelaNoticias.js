import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, FlatList, SafeAreaView } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { COLORS, FONTS, SPACING, BORDER_RADIUS, SHADOWS, GRADIENTS } from "../styles/constants";
import { db } from "../config/firebase";
import { collection, onSnapshot, query, orderBy } from "firebase/firestore";

export default function TelaNoticias() {
  const [noticias, setNoticias] = useState([
    { id: "1", titulo: "Versão 2.0 lançada 🚀", conteudo: "Novo sistema de otimização reduz o uso de memória em 30%." },
    { id: "2", titulo: "Compatibilidade ampliada 💻", conteudo: "Suporte expandido para mais dispositivos e plataformas." },
    { id: "3", titulo: "Atualização de segurança 🔒", conteudo: "Melhorias de proteção contra processos indesejados." },
  ]);

  useEffect(() => {
    if (!db) return undefined;
    try {
      const q = query(collection(db, 'news'), orderBy('createdAt', 'desc'));
      const unsub = onSnapshot(q, (snapshot) => {
        const data = snapshot.docs.map(d => ({ id: d.id, ...d.data() }));
        setNoticias(data);
      }, (err) => {
        // Keep local news if Firestore fails
      });
      return () => unsub();
    } catch (e) {
      // ignore
      return undefined;
    }
  }, []);

  const renderItem = ({ item }) => (
    <View style={styles.card} accessibilityRole="listitem" accessibilityLabel={`Notícia: ${item.titulo}`}>
      <Text style={styles.titulo}>{item.titulo}</Text>
      <Text style={styles.conteudo}>{item.conteudo}</Text>
    </View>
  );

  const Empty = () => (
      <View style={styles.emptyBox}>
      <Text style={styles.emptyTitle}>Nenhuma notícia no momento</Text>
      <Text style={styles.emptySubtitle}>Volte mais tarde para ver as últimas atualizações.</Text>
    </View>
  );

  return (
    <LinearGradient colors={GRADIENTS.hero} style={{ flex: 1 }}>
      <SafeAreaView style={styles.container}>
        <FlatList
          data={noticias}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={{ padding: SPACING.lg, paddingBottom: SPACING.xl, flexGrow: 1 }}
          ListEmptyComponent={<Empty />}
          accessibilityLabel="Lista de Notícias"
        />
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  card: {
    backgroundColor: '#ffffff0D',
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: '#FFFFFF20',
    marginBottom: SPACING.sm,
    ...SHADOWS.md,
  },
  titulo: {
    color: COLORS.textPrimary,
    fontSize: FONTS.sizes.lg,
    fontFamily: FONTS.bold,
    marginBottom: SPACING.xs,
  },
  conteudo: {
    color: COLORS.textSecondary,
    fontSize: FONTS.sizes.md,
    fontFamily: FONTS.regular,
  },
  emptyBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: SPACING.section,
  },
  emptyTitle: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.bold,
    fontSize: FONTS.sizes.xxl,
    marginBottom: SPACING.xs,
  },
  emptySubtitle: {
    color: COLORS.textSecondary,
    fontFamily: FONTS.regular,
    fontSize: FONTS.sizes.md,
  },
});
