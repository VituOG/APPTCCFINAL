import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  Platform,
  SafeAreaView,
  KeyboardAvoidingView,
  Vibration,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { COLORS, FONTS, SPACING, BORDER_RADIUS, SHADOWS, GRADIENTS, COMMON_STYLES } from "../styles/constants";
import { auth, db } from "../config/firebase";
import { collection, addDoc, deleteDoc, doc, onSnapshot, serverTimestamp, query, orderBy } from "firebase/firestore";
import { MaterialIcons } from "@expo/vector-icons";
import { useToast } from "../components/feedback/ToastProvider";

export default function TelaComunidade() {
  const [posts, setPosts] = useState([]);
  const [novoPost, setNovoPost] = useState("");
  const { showToast } = useToast();

  useEffect(() => {
    const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
    const unsub = onSnapshot(q, (snapshot) => {
      const dados = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }));
      setPosts(dados);
    });
    return () => unsub();
  }, []);

  const adicionarPost = async () => {
    const texto = (novoPost || "").trim();
    if (!texto) {
      showToast("O post não pode ser vazio.", "error");
      Vibration.vibrate(50);
      return;
    }
    const user = auth.currentUser;
    const autor = user?.email || "Anônimo";
    try {
      await addDoc(collection(db, "posts"), {
        autor,
        conteudo: texto,
        uid: user?.uid || null,
        createdAt: serverTimestamp(),
      });
      setNovoPost("");
      showToast("Post adicionado com sucesso!", "success");
      Vibration.vibrate(100);
    } catch (e) {
      showToast("Erro ao adicionar post.", "error");
      Vibration.vibrate(200);
    }
  };

  const apagarPost = async (id, uid) => {
    const user = auth.currentUser;
    if (!user || (uid && user.uid !== uid)) {
      showToast("Você só pode apagar seus próprios posts.", "error");
      Vibration.vibrate(100);
      return;
    }
    try {
      await deleteDoc(doc(db, "posts", id));
      showToast("Post apagado com sucesso!", "info");
      Vibration.vibrate(100);
    } catch (e) {
      showToast("Erro ao apagar post.", "error");
      Vibration.vibrate(200);
    }
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.card} 
      onPress={() => { /* Opções futuras como ver detalhes */ }}
      activeOpacity={0.7}
    >
      <View style={styles.cardHeader}>
        <Text style={styles.autor}>{item.autor}</Text>
        {item.uid && auth.currentUser?.uid === item.uid && (
          <TouchableOpacity onPress={() => apagarPost(item.id, item.uid)} activeOpacity={0.7}>
            <Text style={styles.apagar}>Excluir</Text>
          </TouchableOpacity>
        )}
      </View>
      <Text style={styles.conteudo}>{item.conteudo}</Text>
    </TouchableOpacity>
  );

  const Empty = () => (
    <View style={styles.emptyBox}>
      <Text style={styles.emptyTitle}>Seja o primeiro a postar</Text>
      <Text style={styles.emptySubtitle}>Compartilhe sua experiência com a comunidade</Text>
    </View>
  );

  return (
    <LinearGradient colors={GRADIENTS.hero} style={{ flex: 1 }}>
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <View style={styles.container}>
            <View style={styles.inputArea}>
              <View style={styles.inputChip}>
                <TextInput
                  style={styles.input}
                  placeholder="Compartilhe algo com a comunidade..."
                  placeholderTextColor={COLORS.placeholder}
                  value={novoPost}
                  onChangeText={setNovoPost}
                />
              </View>
              <TouchableOpacity style={styles.postarButton} onPress={adicionarPost} activeOpacity={0.7}>
                <LinearGradient colors={GRADIENTS.button} style={styles.postarBg}>
                  <Text style={styles.postarTexto}>Postar</Text>
                </LinearGradient>
              </TouchableOpacity>
            </View>

            <FlatList
              data={posts}
              keyExtractor={(item) => item.id}
              renderItem={renderItem}
              contentContainerStyle={{ paddingBottom: SPACING.xl, flexGrow: 1 }}
              ListEmptyComponent={<Empty />}
            />
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: SPACING.lg,
  },
  inputArea: {
    flexDirection: "row",
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  inputChip: {
    flex: 1,
    backgroundColor: '#ffffff10',
    borderRadius: BORDER_RADIUS.full,
    borderWidth: 1,
    borderColor: '#FFFFFF20',
    paddingHorizontal: SPACING.md,
    justifyContent: 'center',
  },
  input: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.regular,
    fontSize: FONTS.sizes.md,
    paddingVertical: 10,
  },
  postarButton: {
    borderRadius: BORDER_RADIUS.full,
    overflow: 'hidden',
    ...SHADOWS.glowAccent,
  },
  postarBg: {
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  postarTexto: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.bold,
    fontSize: FONTS.sizes.md,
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
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: SPACING.xs,
  },
  autor: {
    color: COLORS.textPrimary,
    fontFamily: FONTS.bold,
    fontSize: FONTS.sizes.md,
  },
  conteudo: {
    color: COLORS.textPrimary,
    fontSize: FONTS.sizes.md,
    fontFamily: FONTS.regular,
    opacity: 0.95,
  },
  apagar: {
    color: COLORS.error,
    fontFamily: FONTS.bold,
    fontSize: FONTS.sizes.sm,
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
