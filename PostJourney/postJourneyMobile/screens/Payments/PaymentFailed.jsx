// screens/Payments/PaymentFailed.js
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
import { useAuth } from "../../context/AuthContext"; // ADD THIS IMPORT

const PaymentFailed = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = useAuth(); // ADD THIS
  const { error, type, amount, onRetry } = route.params || {};

  const getTitle = () => {
    if (type === 'booking') return "Booking Failed";
    if (type === 'listing_fee') return "Listing Failed";
    return "Payment Failed";
  };

  const getMessage = () => {
    if (type === 'booking') {
      return "We couldn't process your booking payment. Please try again or use a different payment method.";
    }
    if (type === 'listing_fee') {
      return "We couldn't process your listing fee payment. Your equipment will not be listed until payment is successful.";
    }
    return "We couldn't process your payment. Please try again.";
  };

  const handleRetry = () => {
    if (onRetry) {
      onRetry();
    } else {
      navigation.goBack();
    }
  };

  const handleGoHome = () => {
    if (!user) {
      navigation.reset({
        index: 0,
        routes: [{ name: "LoginScreen" }],
      });
      return;
    }

    if (user.userType === "service-provider" || user.userType === "service provider") {
      navigation.reset({
        index: 0,
        routes: [{ 
          name: "ServiceProviderDashboard",
          params: {
            userId: user.userId,
            userName: user.name,
            userEmail: user.email
          }
        }],
      });
    } else if (user.userType === "patient") {
      navigation.reset({
        index: 0,
        routes: [{ 
          name: "PatientDashboard",
          params: {
            userId: user.userId,
            userName: user.name,
            userEmail: user.email
          }
        }],
      });
    } else if (user.userType === "admin") {
      navigation.reset({
        index: 0,
        routes: [{ name: "AdminDashboard" }],
      });
    } else {
      // Default to login
      navigation.reset({
        index: 0,
        routes: [{ name: "LoginScreen" }],
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.iconContainer}>
          <Icon name="error-outline" size={100} color="#F44336" />
        </View>
        
        <Text style={styles.title}>{getTitle()}</Text>
        
        <Text style={styles.message}>{getMessage()}</Text>

        {error && (
          <View style={styles.errorCard}>
            <Text style={styles.errorTitle}>Error Details:</Text>
            <Text style={styles.errorText}>{error}</Text>
          </View>
        )}

        {amount && (
          <View style={styles.amountCard}>
            <Text style={styles.amountLabel}>Amount:</Text>
            <Text style={styles.amountValue}>₹{amount}</Text>
          </View>
        )}

        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.retryButton}
            onPress={handleRetry}
          >
            <Icon name="refresh" size={20} color="#FFF" />
            <Text style={styles.retryButtonText}>Try Again</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.homeButton}
            onPress={handleGoHome}
          >
            <Icon name="home" size={20} color="#007AFF" />
            <Text style={styles.homeButtonText}>Go to Home</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.helpText}>
          If the problem persists, please contact support.
        </Text>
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
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#F44336",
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
  errorCard: {
    backgroundColor: "#FFEBEE",
    borderRadius: 8,
    padding: 16,
    width: "100%",
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: "#F44336",
  },
  errorTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#D32F2F",
    marginBottom: 8,
  },
  errorText: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
  amountCard: {
    backgroundColor: "#FFF",
    borderRadius: 8,
    padding: 16,
    width: "100%",
    marginBottom: 24,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  amountLabel: {
    fontSize: 16,
    color: "#666",
  },
  amountValue: {
    fontSize: 20,
    fontWeight: "700",
    color: "#333",
  },
  buttonContainer: {
    flexDirection: "row",
    width: "100%",
    marginBottom: 24,
    gap: 12,
  },
  retryButton: {
    flex: 1,
    backgroundColor: "#F44336",
    borderRadius: 8,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  retryButtonText: {
    fontSize: 16,
    color: "#FFF",
    fontWeight: "600",
    marginLeft: 8,
  },
  homeButton: {
    flex: 1,
    backgroundColor: "#FFF",
    borderRadius: 8,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#007AFF",
  },
  homeButtonText: {
    fontSize: 16,
    color: "#007AFF",
    fontWeight: "600",
    marginLeft: 8,
  },
  helpText: {
    fontSize: 14,
    color: "#888",
    textAlign: "center",
    fontStyle: "italic",
  },
});

export default PaymentFailed;