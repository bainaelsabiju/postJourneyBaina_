// screens/Payments/PaymentSuccess.jsx
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useAuth } from "../../context/AuthContext";

const PaymentSuccess = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = useAuth();

  const {
    transaction,
    type,
    amount,
    equipmentId,
    bookingId,
    patientId,
    providerId
  } = route.params || {};

  // If transaction is not passed, try to get it from route
  const successTransaction = transaction || route.params?.paymentResult?.transaction;

  const getTitle = () => {
    if (type === 'booking') return "Booking Confirmed!";
    if (type === 'listing_fee') return "Equipment Listed!";
    if (type === 'consultation') return "Consultation Booked!";
    return "Payment Successful!";
  };

  const getMessage = () => {
    if (type === 'booking') {
      return "Your equipment booking has been confirmed. You can view your bookings in the bookings section.";
    }
    if (type === 'listing_fee') {
      return "Your equipment has been listed successfully and is now available for patients to book.";
    }
    if (type === 'consultation') {
      return "Your doctor consultation is now booked and confirmed. You will receive a reminder 5 minutes before the session.";
    }
    return "Your payment was processed successfully.";
  };

  const handleDone = () => {
    // Always navigate to PatientDashboard for patients
    if (user?.userType === "patient") {
      navigation.reset({
        index: 0,
        routes: [{
          name: "PatientDashboard",
          params: {
            userId: user.userId,
            userName: user.name || "User",
            userEmail: user.email || "N/A"
          }
        }],
      });
    }
    // For service providers, go to ServiceProviderDashboard
    else if (user?.userType === "service-provider" || user?.userType === "service provider") {
      navigation.reset({
        index: 0,
        routes: [{
          name: "ServiceProviderDashboard",
          params: {
            userId: user.userId,
            userName: user.name || "User",
            userEmail: user.email || "N/A"
          }
        }],
      });
    }
    // For doctors
    else if (user?.userType === "doctor") {
      navigation.reset({
        index: 0,
        routes: [{
          name: "DoctorDashboard",
          params: {
            userId: user.userId,
            userName: user.name || "Doctor",
            userEmail: user.email || "N/A"
          }
        }],
      });
    }
    // Default fallback
    else {
      navigation.reset({
        index: 0,
        routes: [{ name: "LoginScreen" }],
      });
    }
  };

  // Handle "View Details" properly
  const handleViewDetails = () => {
    if (type === 'booking') {
      if (user?.userType === "patient") {
        navigation.navigate("PatientBookingsScreen", {
          patientId: user.userId,
          refresh: true
        });
      } else if (user?.userType === "service-provider" || user?.userType === "service provider") {
        navigation.navigate("ProviderBookingsScreen", {
          providerId: user.userId,
          refresh: true
        });
      }
    } else if (type === 'consultation') {
      if (user?.userType === "patient") {
        navigation.navigate("MyConsultations", {
          patientId: user.userId,
          refresh: true
        });
      }
    } else if (type === 'listing_fee') {
      if (user?.userType === "service-provider" || user?.userType === "service provider") {
        navigation.navigate("EquipmentDashboardScreen", {
          providerId: user.userId,
          refresh: true
        });
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        {/* Success Icon */}
        <View style={styles.iconContainer}>
          <Icon name="check-circle" size={120} color="#4CAF50" />
        </View>

        <Text style={styles.title}>{getTitle()}</Text>

        <Text style={styles.message}>{getMessage()}</Text>

        {/* Transaction Details */}
        <View style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Amount Paid:</Text>
            <Text style={styles.detailValue}>₹{amount}</Text>
          </View>

          {successTransaction?.transactionId && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Transaction ID:</Text>
              <Text style={styles.detailValueSmall}>{successTransaction.transactionId}</Text>
            </View>
          )}

          {successTransaction?.paymentMethod && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Payment Method:</Text>
              <Text style={styles.detailValue}>
                {successTransaction.paymentMethod.toUpperCase()}
              </Text>
            </View>
          )}

          {successTransaction?.status && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Status:</Text>
              <Text style={[styles.detailValue,
              successTransaction.status === 'completed' ? styles.successText : styles.pendingText
              ]}>
                {successTransaction.status.toUpperCase()}
              </Text>
            </View>
          )}

          {(type === 'booking' || type === 'consultation') && bookingId && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>
                {type === 'booking' ? 'Booking ID:' : 'Consultation ID:'}
              </Text>
              <Text style={styles.detailValueSmall}>{bookingId}</Text>
            </View>
          )}

          {type === 'listing_fee' && equipmentId && (
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Equipment ID:</Text>
              <Text style={styles.detailValueSmall}>{equipmentId}</Text>
            </View>
          )}
        </View>

        {/* Action Buttons */}
        <TouchableOpacity
          style={styles.detailsButton}
          onPress={handleViewDetails}
        >
          <Icon name="list-alt" size={20} color="#007AFF" />
          <Text style={styles.detailsButtonText}>
            {type === 'booking' ? 'View My Bookings' : 'View My Equipment'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.doneButton}
          onPress={handleDone}
        >
          <Text style={styles.doneButtonText}>Go to Dashboard</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F5F5",
  },
  content: {
    flex: 1,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
  },
  iconContainer: {
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#333",
    marginBottom: 12,
    textAlign: "center",
  },
  message: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 32,
    lineHeight: 24,
  },
  detailsCard: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 20,
    width: "100%",
    marginBottom: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  detailLabel: {
    fontSize: 16,
    color: "#666",
    flex: 1,
  },
  detailValue: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },
  detailValueSmall: {
    fontSize: 14,
    color: "#666",
    flex: 2,
    textAlign: "right",
  },
  detailsButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#FFF",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#007AFF",
    marginBottom: 16,
    width: "100%",
    justifyContent: "center",
  },
  detailsButtonText: {
    fontSize: 16,
    color: "#007AFF",
    fontWeight: "600",
    marginLeft: 8,
  },
  doneButton: {
    backgroundColor: "#007AFF",
    borderRadius: 8,
    padding: 16,
    width: "100%",
    alignItems: "center",
  },
  doneButtonText: {
    fontSize: 18,
    color: "#FFF",
    fontWeight: "600",
  },
  successText: {
    color: '#4CAF50',
  },
  pendingText: {
    color: '#FF9800',
  },
});

export default PaymentSuccess;