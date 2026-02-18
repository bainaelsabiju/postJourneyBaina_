// screens/Payments/CashOnDeliverySuccess.jsx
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

const CashOnDeliverySuccess = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = useAuth();
  
  const { 
    bookingId,
    amount,
    bookingData
  } = route.params || {};

  const handleGoHome = () => {
    if (!user) {
      navigation.reset({
        index: 0,
        routes: [{ name: "LoginScreen" }],
      });
      return;
    }

    if (user.userType === "patient") {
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
    } else if (user.userType === "service-provider" || user.userType === "service provider") {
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
    } else {
      navigation.reset({
        index: 0,
        routes: [{ name: "LoginScreen" }],
      });
    }
  };

  const handleViewBooking = () => {
    if (user?.userType === "patient") {
      navigation.navigate("PatientBookingsScreen", {
        patientId: user.userId,
        refresh: true
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Icon name="check-circle" size={100} color="#4CAF50" />
        </View>
        
        <Text style={styles.title}>Order Confirmed!</Text>
        
        <Text style={styles.message}>
          Your order has been placed successfully with Cash on Delivery.
          Please have ₹{amount} ready when the equipment is delivered.
        </Text>

        <View style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Order ID:</Text>
            <Text style={styles.detailValueSmall}>{bookingId?.substring(0, 8)}...</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Amount to Pay:</Text>
            <Text style={styles.detailValue}>₹{amount}</Text>
          </View>
          
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Payment Method:</Text>
            <Text style={styles.detailValue}>CASH ON DELIVERY</Text>
          </View>
        </View>

        <View style={styles.instructions}>
          <Text style={styles.instructionsTitle}>Important Instructions:</Text>
          <Text style={styles.instruction}>1. Keep cash ready when equipment arrives</Text>
          <Text style={styles.instruction}>2. Verify equipment condition before payment</Text>
          <Text style={styles.instruction}>3. Get receipt from delivery person</Text>
          <Text style={styles.instruction}>4. Contact support if any issues</Text>
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.viewButton}
            onPress={handleViewBooking}
          >
            <Icon name="list-alt" size={20} color="#007AFF" />
            <Text style={styles.viewButtonText}>View My Orders</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.homeButton}
            onPress={handleGoHome}
          >
            <Icon name="home" size={20} color="#FFF" />
            <Text style={styles.homeButtonText}>Go to Home</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

// Keep the styles the same...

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
    marginBottom: 24,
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
  instructions: {
    backgroundColor: "#E8F5E9",
    borderRadius: 8,
    padding: 16,
    width: "100%",
    marginBottom: 24,
    borderLeftWidth: 4,
    borderLeftColor: "#4CAF50",
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#2E7D32",
    marginBottom: 12,
  },
  instruction: {
    fontSize: 14,
    color: "#388E3C",
    marginBottom: 6,
    marginLeft: 8,
  },
  buttonContainer: {
    width: "100%",
    gap: 12,
  },
  viewButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    backgroundColor: "#FFF",
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#007AFF",
    justifyContent: "center",
  },
  viewButtonText: {
    fontSize: 16,
    color: "#007AFF",
    fontWeight: "600",
    marginLeft: 8,
  },
  homeButton: {
    backgroundColor: "#007AFF",
    borderRadius: 8,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  homeButtonText: {
    fontSize: 16,
    color: "#FFF",
    fontWeight: "600",
    marginLeft: 8,
  },
});

export default CashOnDeliverySuccess;