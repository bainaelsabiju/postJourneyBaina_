import React, { useEffect, useState } from "react";
import {
    View,
    Text,
    FlatList,
    StyleSheet,
    TouchableOpacity,
    Alert,
    Platform,
    ActivityIndicator,
    Modal,
    TextInput,
    Image
} from "react-native";
import axios from "axios";

export default function ManageDoctors() {
    const [doctors, setDoctors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [modalVisible, setModalVisible] = useState(false);

    // Form State
    const [name, setName] = useState("");
    const [specialization, setSpecialization] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [fee, setFee] = useState("");

    const BASE_URL = Platform.OS === "web"
        ? "http://localhost:5000"
        : "http://172.20.10.5:5000";

    const fetchDoctors = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`${BASE_URL}/api/doctors`);
            setDoctors(response.data);
        } catch (err) {
            console.error(err);
            Alert.alert("Error", "Failed to fetch doctors");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDoctors();
    }, []);

    const handleAddDoctor = async () => {
        if (!name || !specialization || !email || !phone || !fee) {
            Alert.alert("Error", "All fields are required");
            return;
        }

        try {
            const response = await axios.post(`${BASE_URL}/api/add-doctor`, {
                name,
                specialization,
                email,
                phone,
                fee: Number(fee)
            });

            if (response.status === 201) {
                Alert.alert("Success", "Doctor added successfully");
                setModalVisible(false);
                fetchDoctors();
                // Reset form
                setName("");
                setSpecialization("");
                setEmail("");
                setPhone("");
                setFee("");
            }
        } catch (err) {
            Alert.alert("Error", err.response?.data?.error || "Failed to add doctor");
        }
    };

    const handleDeleteDoctor = async (id) => {
        Alert.alert(
            "Confirm Delete",
            "Are you sure you want to delete this doctor?",
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Delete",
                    style: "destructive",
                    onPress: async () => {
                        try {
                            await axios.delete(`${BASE_URL}/api/doctor/${id}`);
                            fetchDoctors();
                        } catch (err) {
                            Alert.alert("Error", "Failed to delete doctor");
                        }
                    }
                }
            ]
        );
    };

    const renderDoctor = ({ item }) => (
        <View style={styles.card}>
            <Image
                source={{ uri: item.image || "https://cdn-icons-png.flaticon.com/512/377/377429.png" }}
                style={styles.image}
            />
            <View style={styles.info}>
                <Text style={styles.name}>{item.name}</Text>
                <Text style={styles.spec}>{item.specialization}</Text>
                <Text style={styles.detail}>📧 {item.email}</Text>
                <Text style={styles.detail}>📞 {item.phone}</Text>
                <Text style={styles.fee}>💰 ${item.fee}</Text>
            </View>
            <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => handleDeleteDoctor(item._id)}
            >
                <Text style={styles.deleteText}>🗑️</Text>
            </TouchableOpacity>
        </View>
    );

    return (
        <View style={styles.container}>
            <Text style={styles.heading}>Manage Doctors</Text>

            <TouchableOpacity
                style={styles.addBtn}
                onPress={() => setModalVisible(true)}
            >
                <Text style={styles.addBtnText}>+ Add New Doctor</Text>
            </TouchableOpacity>

            {loading ? (
                <ActivityIndicator size="large" color="#0066cc" />
            ) : (
                <FlatList
                    data={doctors}
                    keyExtractor={(item) => item._id}
                    renderItem={renderDoctor}
                    contentContainerStyle={{ paddingBottom: 20 }}
                />
            )}

            <Modal visible={modalVisible} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Add New Doctor</Text>

                        <TextInput style={styles.input} placeholder="Full Name" value={name} onChangeText={setName} />
                        <TextInput style={styles.input} placeholder="Specialization (e.g. Cardiologist)" value={specialization} onChangeText={setSpecialization} />
                        <TextInput style={styles.input} placeholder="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
                        <TextInput style={styles.input} placeholder="Phone Number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" />
                        <TextInput style={styles.input} placeholder="Consultation Fee ($)" value={fee} onChangeText={setFee} keyboardType="numeric" />

                        <View style={styles.modalActions}>
                            <TouchableOpacity style={[styles.btn, styles.cancelBtn]} onPress={() => setModalVisible(false)}>
                                <Text style={styles.btnText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity style={[styles.btn, styles.saveBtn]} onPress={handleAddDoctor}>
                                <Text style={styles.btnText}>Save Doctor</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, padding: 20, backgroundColor: "#f8f9fa" },
    heading: { fontSize: 24, fontWeight: "bold", textAlign: "center", marginBottom: 20 },
    addBtn: { backgroundColor: "#28a745", padding: 15, borderRadius: 10, marginBottom: 20, alignItems: "center" },
    addBtnText: { color: "white", fontSize: 16, fontWeight: "bold" },
    card: { flexDirection: "row", backgroundColor: "white", padding: 15, borderRadius: 10, marginBottom: 10, alignItems: "center", elevation: 3 },
    image: { width: 60, height: 60, borderRadius: 30, marginRight: 15 },
    info: { flex: 1 },
    name: { fontSize: 18, fontWeight: "bold" },
    spec: { fontSize: 14, color: "#666", marginBottom: 5 },
    detail: { fontSize: 12, color: "#555" },
    fee: { fontSize: 14, fontWeight: "bold", color: "#0066cc", marginTop: 5 },
    deleteBtn: { padding: 10 },
    deleteText: { fontSize: 20 },
    modalOverlay: { flex: 1, backgroundColor: "rgba(0,0,0,0.5)", justifyContent: "center", padding: 20 },
    modalContent: { backgroundColor: "white", padding: 20, borderRadius: 15 },
    modalTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 15, textAlign: "center" },
    input: { borderWidth: 1, borderColor: "#ddd", padding: 12, borderRadius: 8, marginBottom: 10, fontSize: 16 },
    modalActions: { flexDirection: "row", justifyContent: "space-between", marginTop: 10 },
    btn: { flex: 1, padding: 12, borderRadius: 8, alignItems: "center", marginHorizontal: 5 },
    cancelBtn: { backgroundColor: "#6c757d" },
    saveBtn: { backgroundColor: "#0066cc" },
    btnText: { color: "white", fontWeight: "bold" }
});
