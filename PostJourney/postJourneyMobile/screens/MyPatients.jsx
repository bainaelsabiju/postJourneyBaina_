import React, { useState, useEffect } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TouchableOpacity,
    ScrollView,
    ActivityIndicator,
    ImageBackground,
    Modal,
    TextInput,
} from 'react-native';
import axios from 'axios';

const BASE_URL = "http://172.20.10.5:5000";

export default function MyPatients({ route, navigation }) {
    const { userId } = route.params;
    const [patients, setPatients] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    // Patient History Modal
    const [historyModalVisible, setHistoryModalVisible] = useState(false);
    const [selectedPatient, setSelectedPatient] = useState(null);
    const [patientHistory, setPatientHistory] = useState(null);
    const [patientDocuments, setPatientDocuments] = useState([]);
    const [loadingHistory, setLoadingHistory] = useState(false);

    useEffect(() => {
        fetchPatients();
    }, []);

    const fetchPatients = async () => {
        setLoading(true);
        try {
            const response = await axios.get(`${BASE_URL}/api/doctor/${userId}/consultations`);

            // Group consultations by patient
            const patientMap = new Map();
            response.data.forEach(consultation => {
                const patientId = consultation.patientId;
                if (!patientMap.has(patientId)) {
                    patientMap.set(patientId, {
                        patientId,
                        patientName: consultation.patientName,
                        consultations: [],
                        lastConsultation: consultation.consultationDate,
                    });
                }
                patientMap.get(patientId).consultations.push(consultation);

                // Update last consultation if this one is more recent
                const current = new Date(consultation.consultationDate);
                const last = new Date(patientMap.get(patientId).lastConsultation);
                if (current > last) {
                    patientMap.get(patientId).lastConsultation = consultation.consultationDate;
                }
            });

            // Sort consultations for each patient by date (latest first)
            patientMap.forEach(patient => {
                patient.consultations.sort((a, b) =>
                    new Date(b.consultationDate) - new Date(a.consultationDate)
                );
            });

            const patientList = Array.from(patientMap.values()).sort((a, b) =>
                new Date(b.lastConsultation) - new Date(a.lastConsultation)
            );

            setPatients(patientList);
        } catch (error) {
            console.error("Error fetching patients:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleViewPatientHistory = async (patient) => {
        setSelectedPatient(patient);
        setLoadingHistory(true);
        setHistoryModalVisible(true);

        try {
            const [historyRes, docsRes] = await Promise.all([
                axios.get(`${BASE_URL}/api/patient/${patient.patientId}/history`),
                axios.get(`${BASE_URL}/api/patient/${patient.patientId}/documents`)
            ]);

            if (historyRes.data.success) {
                setPatientHistory(historyRes.data);
            }
            if (docsRes.data.success) {
                setPatientDocuments(docsRes.data.documents);
            }
        } catch (e) {
            console.error("Error loading patient history:", e);
        } finally {
            setLoadingHistory(false);
        }
    };

    const filteredPatients = patients.filter(patient =>
        patient.patientName.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <ImageBackground
            source={require("../assets/pjlogo_bg.png")}
            style={styles.bg}
            resizeMode="cover"
        >
            <View style={styles.overlay}>
                <ScrollView contentContainerStyle={styles.container}>
                    <View style={styles.header}>
                        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
                            <Text style={styles.backBtnText}>← Back</Text>
                        </TouchableOpacity>
                        <Text style={styles.title}>My Patients</Text>
                        <Text style={styles.subtitle}>View patient history and records</Text>
                    </View>

                    {/* Search Bar */}
                    <View style={styles.searchCard}>
                        <View style={styles.accentBar} />
                        <TextInput
                            style={styles.searchInput}
                            placeholder="Search patients..."
                            value={searchQuery}
                            onChangeText={setSearchQuery}
                            placeholderTextColor="#94a3b8"
                        />
                    </View>

                    {/* Stats Card */}
                    <View style={styles.statsCard}>
                        <View style={styles.statItem}>
                            <Text style={styles.statNumber}>{patients.length}</Text>
                            <Text style={styles.statLabel}>Total Patients</Text>
                        </View>
                        <View style={styles.statDivider} />
                        <View style={styles.statItem}>
                            <Text style={styles.statNumber}>
                                {patients.reduce((sum, p) => sum + p.consultations.length, 0)}
                            </Text>
                            <Text style={styles.statLabel}>Consultations</Text>
                        </View>
                    </View>

                    {/* Patient List */}
                    <View style={styles.section}>
                        <Text style={styles.sectionTitle}>Patient List</Text>

                        {loading ? (
                            <ActivityIndicator size="large" color="#1E88E5" style={{ marginTop: 20 }} />
                        ) : filteredPatients.length === 0 ? (
                            <View style={styles.emptyContainer}>
                                <Text style={styles.emptyIcon}>👥</Text>
                                <Text style={styles.emptyText}>
                                    {searchQuery ? 'No patients found' : 'No patients yet'}
                                </Text>
                            </View>
                        ) : (
                            filteredPatients.map((patient) => (
                                <TouchableOpacity
                                    key={patient.patientId}
                                    style={styles.patientCard}
                                    onPress={() => handleViewPatientHistory(patient)}
                                >
                                    <View style={styles.patientAccent} />
                                    <View style={styles.patientContent}>
                                        <View style={styles.patientHeader}>
                                            <View style={styles.patientIconCircle}>
                                                <Text style={styles.patientIcon}>👤</Text>
                                            </View>
                                            <View style={styles.patientInfo}>
                                                <Text style={styles.patientName}>{patient.patientName}</Text>
                                                <Text style={styles.patientMeta}>
                                                    {patient.consultations.length} consultation{patient.consultations.length !== 1 ? 's' : ''}
                                                </Text>
                                                <Text style={styles.patientDate}>
                                                    Last visit: {new Date(patient.lastConsultation).toLocaleDateString()}
                                                </Text>
                                            </View>
                                        </View>
                                        <View style={styles.viewBtn}>
                                            <Text style={styles.viewBtnText}>View →</Text>
                                        </View>
                                    </View>
                                </TouchableOpacity>
                            ))
                        )}
                    </View>
                </ScrollView>
            </View>

            {/* Patient History Modal */}
            <Modal
                visible={historyModalVisible}
                transparent={true}
                animationType="slide"
                onRequestClose={() => setHistoryModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <ScrollView contentContainerStyle={styles.modalContainer}>
                        {loadingHistory ? (
                            <ActivityIndicator size="large" color="#1E88E5" />
                        ) : (
                            <>
                                <Text style={styles.modalTitle}>Patient History</Text>
                                <Text style={styles.modalSubtitle}>{selectedPatient?.patientName}</Text>

                                {patientHistory?.patient && (
                                    <View style={styles.patientInfoCard}>
                                        <Text style={styles.patientInfoText}>Age: {patientHistory.patient.age || 'N/A'}</Text>
                                        <Text style={styles.patientInfoText}>Gender: {patientHistory.patient.gender || 'N/A'}</Text>
                                        <Text style={styles.patientInfoText}>Condition: {patientHistory.patient.primaryCondition || 'N/A'}</Text>
                                        <Text style={styles.patientInfoText}>Phone: {patientHistory.patient.phoneNumber || 'N/A'}</Text>
                                    </View>
                                )}

                                <Text style={styles.sectionTitle}>📄 Medical Documents</Text>
                                {patientDocuments.length === 0 ? (
                                    <Text style={styles.emptyText}>No documents uploaded</Text>
                                ) : (
                                    patientDocuments.map(doc => (
                                        <View key={doc._id} style={styles.documentCard}>
                                            <Text style={styles.documentName}>
                                                {doc.fileType === 'pdf' ? '📄' : '🖼️'} {doc.fileName}
                                            </Text>
                                            <Text style={styles.documentDate}>
                                                {new Date(doc.uploadedAt).toLocaleDateString()}
                                            </Text>
                                        </View>
                                    ))
                                )}

                                <Text style={styles.sectionTitle}>📋 Consultation History</Text>
                                {patientHistory?.consultations?.length === 0 ? (
                                    <Text style={styles.emptyText}>No consultations</Text>
                                ) : (
                                    patientHistory?.consultations?.map((consult, idx) => (
                                        <View key={idx} style={styles.historyCard}>
                                            <Text style={styles.historyDate}>
                                                {new Date(consult.consultationDate).toDateString()} - {consult.timeSlot}
                                            </Text>
                                            <Text style={styles.historyDoctor}>Dr. {consult.doctorName}</Text>
                                            <Text style={styles.historyProblem}>Problem: {consult.problemDescription}</Text>
                                            {consult.diagnosis && (
                                                <Text style={styles.historyDetail}>Diagnosis: {consult.diagnosis}</Text>
                                            )}
                                            {consult.medicines && (
                                                <Text style={styles.historyDetail}>Medicines: {consult.medicines}</Text>
                                            )}
                                            {consult.exerciseAdvice && (
                                                <Text style={styles.historyDetail}>Exercise: {consult.exerciseAdvice}</Text>
                                            )}
                                        </View>
                                    ))
                                )}

                                <TouchableOpacity
                                    style={styles.closeBtn}
                                    onPress={() => setHistoryModalVisible(false)}
                                >
                                    <Text style={styles.closeBtnText}>Close</Text>
                                </TouchableOpacity>
                            </>
                        )}
                    </ScrollView>
                </View>
            </Modal>
        </ImageBackground>
    );
}

const styles = StyleSheet.create({
    bg: { flex: 1 },
    overlay: { flex: 1, backgroundColor: 'rgba(245, 250, 255, 0.75)' },
    container: {
        paddingHorizontal: 22,
        paddingTop: 60,
        paddingBottom: 40,
    },

    header: {
        marginBottom: 25,
    },
    backBtn: {
        marginBottom: 15,
    },
    backBtnText: {
        fontSize: 16,
        color: '#1E88E5',
        fontWeight: '600',
    },
    title: {
        fontSize: 28,
        fontWeight: '800',
        color: '#2C3E50',
        marginBottom: 5,
    },
    subtitle: {
        fontSize: 15,
        color: '#5C768D',
        fontWeight: '500',
    },

    searchCard: {
        backgroundColor: '#fff',
        borderRadius: 18,
        padding: 16,
        marginBottom: 20,
        elevation: 3,
        shadowColor: '#2C3E50',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 10,
        overflow: 'hidden',
        position: 'relative',
    },
    accentBar: {
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        width: 4,
        backgroundColor: '#1E88E5',
    },
    searchInput: {
        fontSize: 15,
        color: '#2C3E50',
        fontWeight: '500',
        paddingLeft: 8,
    },

    statsCard: {
        backgroundColor: '#fff',
        borderRadius: 18,
        padding: 20,
        marginBottom: 25,
        flexDirection: 'row',
        justifyContent: 'space-around',
        elevation: 4,
        shadowColor: '#2C3E50',
        shadowOffset: { width: 0, height: 5 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        borderWidth: 1,
        borderColor: '#E1E8ED',
    },
    statItem: {
        alignItems: 'center',
    },
    statNumber: {
        fontSize: 32,
        fontWeight: '800',
        color: '#1E88E5',
        marginBottom: 5,
    },
    statLabel: {
        fontSize: 13,
        color: '#5C768D',
        fontWeight: '600',
    },
    statDivider: {
        width: 1,
        backgroundColor: '#E1E8ED',
    },

    section: {
        marginBottom: 20,
    },
    sectionTitle: {
        fontSize: 19,
        fontWeight: '700',
        marginBottom: 16,
        color: '#2C3E50',
    },

    emptyContainer: {
        alignItems: 'center',
        paddingVertical: 40,
    },
    emptyIcon: {
        fontSize: 64,
        marginBottom: 15,
    },
    emptyText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#94a3b8',
    },

    patientCard: {
        backgroundColor: '#fff',
        borderRadius: 18,
        padding: 16,
        marginBottom: 12,
        elevation: 3,
        shadowColor: '#2C3E50',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 10,
        borderWidth: 1,
        borderColor: '#E1E8ED',
        overflow: 'hidden',
        position: 'relative',
    },
    patientAccent: {
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        width: 4,
        backgroundColor: '#1E88E5',
    },
    patientContent: {
        paddingLeft: 8,
    },
    patientHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10,
    },
    patientIconCircle: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#EFF6FF',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    patientIcon: {
        fontSize: 24,
    },
    patientInfo: {
        flex: 1,
    },
    patientName: {
        fontSize: 16,
        fontWeight: '800',
        color: '#2C3E50',
        marginBottom: 3,
    },
    patientMeta: {
        fontSize: 13,
        color: '#1E88E5',
        fontWeight: '600',
        marginBottom: 2,
    },
    patientDate: {
        fontSize: 12,
        color: '#5C768D',
    },
    viewBtn: {
        backgroundColor: '#EFF6FF',
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 10,
        alignSelf: 'flex-start',
    },
    viewBtnText: {
        fontSize: 13,
        fontWeight: '700',
        color: '#1E88E5',
    },

    // Modal Styles
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        padding: 20,
    },
    modalContainer: {
        backgroundColor: '#fff',
        borderRadius: 20,
        padding: 20,
        elevation: 5,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#2C3E50',
        marginBottom: 5,
        textAlign: 'center',
    },
    modalSubtitle: {
        fontSize: 16,
        color: '#1E88E5',
        marginBottom: 20,
        textAlign: 'center',
        fontWeight: '700',
    },
    patientInfoCard: {
        backgroundColor: '#F0F4F8',
        padding: 15,
        borderRadius: 15,
        marginBottom: 15,
        borderWidth: 1,
        borderColor: '#E1E8ED',
    },
    patientInfoText: {
        fontSize: 14,
        color: '#2C3E50',
        marginBottom: 5,
        fontWeight: '500',
    },
    documentCard: {
        backgroundColor: '#EFF6FF',
        padding: 12,
        borderRadius: 12,
        marginBottom: 8,
        borderLeftWidth: 4,
        borderLeftColor: '#1E88E5',
    },
    documentName: {
        fontSize: 14,
        fontWeight: '700',
        color: '#2C3E50',
    },
    documentDate: {
        fontSize: 12,
        color: '#5C768D',
        marginTop: 4,
    },
    historyCard: {
        backgroundColor: '#FEF3C7',
        padding: 12,
        borderRadius: 12,
        marginBottom: 10,
        borderLeftWidth: 4,
        borderLeftColor: '#F59E0B',
    },
    historyDate: {
        fontSize: 13,
        fontWeight: '700',
        color: '#92400e',
    },
    historyDoctor: {
        fontSize: 12,
        color: '#78350f',
        marginTop: 2,
    },
    historyProblem: {
        fontSize: 12,
        color: '#451a03',
        marginTop: 4,
        fontWeight: '600',
    },
    historyDetail: {
        fontSize: 12,
        color: '#451a03',
        marginTop: 4,
    },
    closeBtn: {
        backgroundColor: '#1E88E5',
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 20,
    },
    closeBtnText: {
        color: '#fff',
        fontWeight: 'bold',
        fontSize: 15,
    },
});
