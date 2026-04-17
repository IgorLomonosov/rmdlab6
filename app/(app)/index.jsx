import {
    deleteUser,
    EmailAuthProvider,
    reauthenticateWithCredential,
    signOut,
} from "firebase/auth";
import { deleteDoc, doc, getDoc, setDoc } from "firebase/firestore";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { useAuth } from "../../context/AuthContext";
import { auth, db } from "../../firebaseConfig";

export default function HomeScreen() {
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [city, setCity] = useState("");
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [passwordForDelete, setPasswordForDelete] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      if (!user?.uid) return;
      try {
        const docRef = doc(db, "users", user.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setName(data.name || "");
          setAge(data.age || "");
          setCity(data.city || "");
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoadingProfile(false);
      }
    };
    fetchProfile();
  }, [user]);

  const handleSaveProfile = async () => {
    try {
      await setDoc(
        doc(db, "users", user.uid),
        { name, age, city },
        { merge: true },
      );
      Alert.alert("Успіх", "Дані профілю збережено!");
    } catch (error) {
      Alert.alert("Помилка", error.message);
    }
  };

  const handleLogout = async () => {
    await signOut(auth);
  };

  const handleDeleteRequest = () => {
    Alert.alert("Обережно!", "Ви дійсно хочете видалити акаунт?", [
      { text: "Скасувати", style: "cancel" },
      {
        text: "Так, видалити",
        onPress: () => setIsDeleting(true),
        style: "destructive",
      },
    ]);
  };

  const confirmDeleteAccount = async () => {
    if (!passwordForDelete) return Alert.alert("Помилка", "Введіть пароль");
    try {
      const credential = EmailAuthProvider.credential(
        user.email,
        passwordForDelete,
      );
      await reauthenticateWithCredential(user, credential);
      await deleteDoc(doc(db, "users", user.uid));
      await deleteUser(user);
    } catch (error) {
      Alert.alert("Помилка", error.message);
    }
  };

  if (loadingProfile)
    return (
      <View style={[styles.container, { justifyContent: "center" }]}>
        <ActivityIndicator size="large" color="#4F46E5" />
      </View>
    );

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={{ paddingBottom: 40 }}
    >
      <View style={styles.header}>
        <Text style={styles.title}>Мій Профіль</Text>
        <Text style={styles.subtitle}>{user?.email}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Персональні дані</Text>
        <TextInput
          style={styles.input}
          placeholder="Ім'я"
          placeholderTextColor="#9CA3AF"
          value={name}
          onChangeText={setName}
        />
        <TextInput
          style={styles.input}
          placeholder="Вік"
          placeholderTextColor="#9CA3AF"
          value={age}
          onChangeText={setAge}
          keyboardType="numeric"
        />
        <TextInput
          style={styles.input}
          placeholder="Місто"
          placeholderTextColor="#9CA3AF"
          value={city}
          onChangeText={setCity}
        />

        <TouchableOpacity
          style={styles.successButton}
          onPress={handleSaveProfile}
        >
          <Text style={styles.buttonText}>Зберегти дані</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.dangerZone}>
        <Text style={styles.dangerTitle}>Небезпечна зона</Text>
        {isDeleting ? (
          <View>
            <Text style={styles.dangerText}>
              Введіть пароль для підтвердження:
            </Text>
            <TextInput
              style={[styles.input, { borderColor: "#FCA5A5" }]}
              placeholder="Ваш пароль"
              placeholderTextColor="#9CA3AF"
              value={passwordForDelete}
              onChangeText={setPasswordForDelete}
              secureTextEntry
            />
            <View style={styles.rowButtons}>
              <TouchableOpacity
                style={[styles.dangerButton, { flex: 1, marginRight: 10 }]}
                onPress={confirmDeleteAccount}
              >
                <Text style={styles.buttonText}>Остаточно видалити</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.secondaryButton, { flex: 1 }]}
                onPress={() => setIsDeleting(false)}
              >
                <Text style={[styles.buttonText, { color: "#374151" }]}>
                  Скасувати
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <TouchableOpacity
            style={styles.dangerButton}
            onPress={handleDeleteRequest}
          >
            <Text style={styles.buttonText}>Видалити акаунт</Text>
          </TouchableOpacity>
        )}
      </View>

      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <Text style={styles.logoutButtonText}>Вийти з акаунту</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F3F4F6", padding: 20 },
  header: { marginTop: 40, marginBottom: 20, alignItems: "center" },
  title: { fontSize: 28, fontWeight: "bold", color: "#1F2937" },
  subtitle: { fontSize: 14, color: "#6B7280", marginTop: 5 },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 15,
  },
  input: {
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    color: "#1F2937",
    padding: 12,
    marginBottom: 15,
    borderRadius: 10,
    fontSize: 16,
  },
  successButton: {
    backgroundColor: "#10B981",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "600" },
  dangerZone: {
    backgroundColor: "#FEF2F2",
    padding: 20,
    borderRadius: 15,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: "#FCA5A5",
  },
  dangerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#DC2626",
    marginBottom: 15,
  },
  dangerText: { color: "#DC2626", marginBottom: 10 },
  dangerButton: {
    backgroundColor: "#EF4444",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  secondaryButton: {
    backgroundColor: "#E5E7EB",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  rowButtons: { flexDirection: "row", justifyContent: "space-between" },
  logoutButton: {
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#D1D5DB",
    backgroundColor: "#FFFFFF",
  },
  logoutButtonText: { color: "#374151", fontSize: 16, fontWeight: "600" },
});
