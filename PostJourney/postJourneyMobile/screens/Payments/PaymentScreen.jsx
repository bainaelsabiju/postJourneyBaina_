// screens/Payments/PaymentScreen.jsx
import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  SafeAreaView,
  TextInput  // ADD THIS IMPORT
} from "react-native";
import { useNavigation, useRoute } from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialIcons";
import { useAuth } from "../../context/AuthContext";

const PaymentScreen = () => {
  const navigation = useNavigation();
  const route = useRoute();
  const { user } = useAuth();

  // CORRECT IP ADDRESS
  const BASE_URL = "http://172.20.10.5:5000";

  // Get payment details from navigation
  const {
    type, // 'booking' or 'listing_fee'
    amount,
    bookingId,
    equipmentId,
    providerId,
    bookingData
  } = route.params || {};

  const [selectedMethod, setSelectedMethod] = useState("");
  const [selectedSubtype, setSelectedSubtype] = useState("");
  const [upiId, setUpiId] = useState("");
  const [cardDetails, setCardDetails] = useState({
    number: "",
    expiry: "",
    cvv: "",
    name: ""
  });
  const [isProcessing, setIsProcessing] = useState(false);

  const paymentTitle = type === 'booking' ? 'Booking Payment' :
    type === 'consultation' ? 'Doctor Consultation Payment' : 'Listing Fee Payment';
  const description = type === 'booking'
    ? 'Complete payment to confirm your booking'
    : type === 'consultation'
      ? 'Complete payment for your doctor consultation'
      : 'Pay 5% listing fee to list your equipment';

  console.log("PaymentSuccess route params:", route.params);

  // Payment methods data - FIXED: Filtered by type
  const paymentOptions = type === 'listing_fee'
    ? [
      {
        id: "upi",
        name: "UPI",
        icon: "smartphone",
        color: "#4CAF50",
        subtypes: [
          { id: "google_pay", name: "Google Pay", icon: "smartphone" },
          { id: "phonepe", name: "PhonePe", icon: "phone-android" },
          { id: "paytm", name: "Paytm", icon: "account-balance-wallet" },
          { id: "other_upi", name: "Other UPI", icon: "qr-code" }
        ]
      },
      {
        id: "card",
        name: "Debit/Credit Card",
        icon: "credit-card",
        color: "#2196F3",
        subtypes: [
          { id: "visa", name: "Visa", icon: "credit-card" },
          { id: "mastercard", name: "MasterCard", icon: "credit-card" },
          { id: "amex", name: "American Express", icon: "credit-card" },
          { id: "razorpay", name: "Razorpay Card", icon: "credit-card" }
        ]
      },
      {
        id: "netbanking",
        name: "Net Banking",
        icon: "account-balance",
        color: "#9C27B0",
        subtypes: [
          { id: "hdfc", name: "HDFC Bank", icon: "account-balance" },
          { id: "icici", name: "ICICI Bank", icon: "account-balance" },
          { id: "sbi", name: "SBI", icon: "account-balance" }
        ]
      }
    ]
    : [
      {
        id: "upi",
        name: "UPI",
        icon: "smartphone",
        color: "#4CAF50",
        subtypes: [
          { id: "google_pay", name: "Google Pay", icon: "smartphone" },
          { id: "phonepe", name: "PhonePe", icon: "phone-android" },
          { id: "paytm", name: "Paytm", icon: "account-balance-wallet" },
          { id: "other_upi", name: "Other UPI", icon: "qr-code" }
        ]
      },
      {
        id: "card",
        name: "Debit/Credit Card",
        icon: "credit-card",
        color: "#2196F3",
        subtypes: [
          { id: "visa", name: "Visa", icon: "credit-card" },
          { id: "mastercard", name: "MasterCard", icon: "credit-card" },
          { id: "amex", name: "American Express", icon: "credit-card" },
          { id: "razorpay", name: "Razorpay Card", icon: "credit-card" }
        ]
      },
      {
        id: "netbanking",
        name: "Net Banking",
        icon: "account-balance",
        color: "#9C27B0",
        subtypes: [
          { id: "hdfc", name: "HDFC Bank", icon: "account-balance" },
          { id: "icici", name: "ICICI Bank", icon: "account-balance" },
          { id: "sbi", name: "SBI", icon: "account-balance" }
        ]
      },
      {
        id: "wallet",
        name: "Wallet",
        icon: "wallet",
        color: "#FF9800",
        subtypes: [
          { id: "gift_card", name: "Gift Card", icon: "card-giftcard" },
          { id: "amazon_pay", name: "Amazon Pay", icon: "shopping-cart" }
        ]
      },
      {
        id: "cod",
        name: "Cash on Delivery",
        icon: "local-atm",
        color: "#795548",
        subtypes: []
      }
    ];

  // Prefill test card details for testing
  const prefillTestCard = (cardType) => {
    const testCards = {
      visa: {
        number: "4242 4242 4242 4242",
        expiry: "12/30",
        cvv: "123",
        name: "Test User"
      },
      mastercard: {
        number: "5555 5555 5555 4444",
        expiry: "12/30",
        cvv: "123",
        name: "Test User"
      },
      amex: {
        number: "3782 822463 10005",
        expiry: "12/30",
        cvv: "1234",
        name: "Test User"
      }
    };

    setCardDetails(testCards[cardType] || testCards.visa);
  };

  // Generate mock UPI ID
  const generateMockUPI = () => {
    const upiHandles = ['@okicici', '@axisbank', '@ybl', '@paytm'];
    const handle = upiHandles[Math.floor(Math.random() * upiHandles.length)];
    const mockUPI = `${user?.phoneNumber?.slice(-10) || '9876543210'}${handle}`;
    setUpiId(mockUPI);
    return mockUPI;
  };

  // Mark equipment as listed after payment
  const markEquipmentAsListed = async (equipId, transactionId) => {
    try {
      const response = await fetch(`${BASE_URL}/equipment/${equipId}/mark-listed`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          transactionId,
          paymentMethod: selectedMethod
        }),
      });

      const result = await response.json();
      console.log("Mark listed result:", result);

      if (!result.success) {
        console.warn("Failed to mark equipment as listed:", result.message);
      }
    } catch (error) {
      console.error("Error marking equipment as listed:", error);
    }
  };


  // Render payment method subtypes
  const renderSubtypes = (method) => {
    if (selectedMethod !== method.id || !method.subtypes || method.subtypes.length === 0) {
      return null;
    }

    return (
      <View style={styles.subtypesContainer}>
        <Text style={styles.subtypeLabel}>Select Option:</Text>
        <View style={styles.subtypeButtons}>
          {method.subtypes.map((subtype) => (
            <TouchableOpacity
              key={subtype.id}
              style={[
                styles.subtypeButton,
                selectedSubtype === subtype.id && styles.subtypeButtonActive
              ]}
              onPress={() => {
                setSelectedSubtype(subtype.id);
                if (method.id === 'card' && subtype.id !== 'razorpay') {
                  prefillTestCard(subtype.id);
                }
                if (method.id === 'upi' && subtype.id === 'other_upi') {
                  generateMockUPI();
                }
              }}
            >
              <Icon name={subtype.icon} size={20} color="#666" />
              <Text style={styles.subtypeButtonText}>{subtype.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    );
  };

  // Add input fields for payment details - UPDATED FUNCTION
  const renderPaymentDetailsInputs = () => {
    if (selectedMethod === 'upi' && selectedSubtype === 'other_upi') {
      return (
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Enter UPI ID:</Text>
          <TextInput
            style={styles.inputField}
            placeholder="example@upi"
            value={upiId}
            onChangeText={setUpiId}
            autoCapitalize="none"
            keyboardType="email-address"
          />
          <Text style={styles.inputNote}>Example: 9876543210@okicici</Text>
          <TouchableOpacity
            style={styles.testDataButton}
            onPress={generateMockUPI}
          >
            <Text style={styles.testDataButtonText}>Generate Test UPI ID</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (selectedMethod === 'card' && selectedSubtype !== 'razorpay') {
      return (
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Card Details:</Text>
          <TextInput
            style={styles.inputField}
            placeholder="Card Number"
            value={cardDetails.number}
            onChangeText={(text) => setCardDetails({ ...cardDetails, number: text })}
            keyboardType="numeric"
            maxLength={19}
          />
          <View style={styles.rowInputs}>
            <TextInput
              style={[styles.inputField, { flex: 1, marginRight: 8 }]}
              placeholder="MM/YY"
              value={cardDetails.expiry}
              onChangeText={(text) => setCardDetails({ ...cardDetails, expiry: text })}
              maxLength={5}
            />
            <TextInput
              style={[styles.inputField, { flex: 1, marginLeft: 8 }]}
              placeholder="CVV"
              value={cardDetails.cvv}
              onChangeText={(text) => setCardDetails({ ...cardDetails, cvv: text })}
              keyboardType="numeric"
              maxLength={4}
              secureTextEntry
            />
          </View>
          <TextInput
            style={styles.inputField}
            placeholder="Cardholder Name"
            value={cardDetails.name}
            onChangeText={(text) => setCardDetails({ ...cardDetails, name: text })}
          />
          <TouchableOpacity
            style={styles.testDataButton}
            onPress={() => prefillTestCard(selectedSubtype || 'visa')}
          >
            <Text style={styles.testDataButtonText}>Fill Test Card Data</Text>
          </TouchableOpacity>
        </View>
      );
    }

    if (selectedMethod === 'netbanking') {
      return (
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Net Banking Details:</Text>
          <Text style={styles.infoText}>
            You will be redirected to your bank's secure portal for payment.
          </Text>
          {selectedSubtype && (
            <Text style={styles.bankSelected}>
              Selected Bank: {paymentOptions.find(m => m.id === 'netbanking')?.subtypes?.find(s => s.id === selectedSubtype)?.name || 'Bank'}
            </Text>
          )}
        </View>
      );
    }

    if (selectedMethod === 'wallet') {
      return (
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Wallet Details:</Text>
          <Text style={styles.infoText}>
            You will be redirected to your wallet app for payment.
          </Text>
        </View>
      );
    }

    if (selectedMethod === 'cod') {
      return (
        <View style={styles.inputContainer}>
          <Text style={styles.inputLabel}>Cash on Delivery:</Text>
          <Text style={styles.infoText}>
            Pay in cash when the equipment is delivered to you.
          </Text>
          <Text style={styles.warningText}>
            Note: A small convenience fee may apply.
          </Text>
        </View>
      );
    }

    return null;
  };

  // Process payment - FIXED VERSION
  // Process payment - FIXED VERSION
  const processPayment = async () => {
    // 🔥 FIX 1: Check if ANY payment method is selected
    if (!selectedMethod) {
      Alert.alert("Error", "Please select a payment method");
      return;
    }

    // Get the selected method object
    const selectedMethodObj = paymentOptions.find(m => m.id === selectedMethod);

    // 🔥 FIX 2: Check if method has subtypes AND user hasn't selected one
    if (selectedMethodObj?.subtypes && selectedMethodObj.subtypes.length > 0 && !selectedSubtype) {
      Alert.alert("Error", `Please select a ${selectedMethodObj.name} option`);
      return;
    }

    // 🔥 FIX 3: Additional validation for specific methods
    if (selectedMethod === 'upi' && selectedSubtype === 'other_upi' && !upiId.trim()) {
      Alert.alert("Error", "Please enter your UPI ID");
      return;
    }

    if (selectedMethod === 'card' && selectedSubtype !== 'razorpay') {
      // Basic validation
      if (!cardDetails.number || cardDetails.number.replace(/\s/g, '').length < 16) {
        Alert.alert("Error", "Please enter a valid 16-digit card number");
        return;
      }
      if (!cardDetails.expiry || cardDetails.expiry.length < 5) {
        Alert.alert("Error", "Please enter valid expiry date (MM/YY)");
        return;
      }
      if (!cardDetails.cvv || cardDetails.cvv.length < 3) {
        Alert.alert("Error", "Please enter valid CVV");
        return;
      }
      if (!cardDetails.name || cardDetails.name.trim() === '') {
        Alert.alert("Error", "Please enter cardholder name");
        return;
      }
    }

    // For COD, handle separately
    if ((selectedMethod === 'cod' || bookingData?.paymentMethod === 'cod') && type === 'booking') {
      navigation.navigate("CashOnDeliverySuccess", {
        bookingId,
        amount,
        bookingData: {
          ...bookingData,
          paymentMethod: 'cod'
        }
      });
      return;
    }

    setIsProcessing(true);

    try {
      // Prepare payment details
      let paymentDetails = {};

      if (selectedMethod === 'upi') {
        if (selectedSubtype === 'other_upi') {
          paymentDetails = { upiId: upiId.trim() };
        } else {
          paymentDetails = { upiApp: selectedSubtype };
        }
      } else if (selectedMethod === 'card') {
        paymentDetails = {
          ...cardDetails,
          // Clean card number (remove spaces)
          number: cardDetails.number.replace(/\s/g, '')
        };
      } else if (selectedMethod === 'netbanking') {
        paymentDetails = { bank: selectedSubtype };
      } else if (selectedMethod === 'wallet') {
        paymentDetails = { wallet: selectedSubtype };
      }

      console.log("Processing payment for:", type);
      console.log("Selected method:", selectedMethod);
      console.log("Selected subtype:", selectedSubtype);
      console.log("Payment details:", paymentDetails);

      // Call payment API
      let endpoint = "";
      let payload = {};

      if (type === 'booking') {
        endpoint = "/payment/process";
        payload = {
          bookingId,
          paymentMethod: selectedMethod,
          simulate: "success", // Default to success since you removed simulation buttons
          paymentDetails: paymentDetails
        };
      } else if (type === 'listing_fee') {
        endpoint = "/payment/listing-fee";
        payload = {
          equipmentId,
          providerId: providerId || user?.userId,
          paymentMethod: selectedMethod,
          simulate: "success",
          paymentDetails: paymentDetails
        };
      } else if (type === 'consultation') {
        endpoint = "/api/book-consultation";
        payload = {
          ...bookingData,
          paymentMethod: selectedMethod,
          simulate: "success",
          paymentDetails: paymentDetails
        };
      }

      console.log("Sending payment request to:", `${BASE_URL}${endpoint}`);
      console.log("Payload:", JSON.stringify(payload, null, 2));

      const response = await fetch(`${BASE_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const result = await response.json();
      console.log("Payment result:", result);

      setIsProcessing(false);

      if (result.success) {
        // If listing fee payment, mark equipment as listed
        if (type === 'listing_fee' && result.success) {
          await markEquipmentAsListed(equipmentId, result.transaction?.transactionId);
        }

        navigation.navigate("PaymentSuccess", {
          transaction: result.transaction,
          type,
          amount,
          equipmentId,
          bookingId: result.bookingId || bookingId, // Use bookingId from backend if available
          patientId: user?.userId,
          providerId: providerId || user?.userId
        });
      } else {
        navigation.navigate("PaymentFailed", {
          error: result.message || result.error || "Payment processing failed",
          type,
          amount,
          onRetry: () => navigation.goBack()
        });
      }

    } catch (error) {
      console.error("Payment error:", error);
      setIsProcessing(false);
      Alert.alert("Payment Error", "Failed to process payment. Please try again.");
    }
  };
  if (isProcessing) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#007AFF" />
        <Text style={styles.loadingText}>Processing Payment...</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Icon name="arrow-back" size={24} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>{paymentTitle}</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.scrollView}>
        <View style={styles.amountCard}>
          <Text style={styles.amountLabel}>Amount to Pay</Text>
          <Text style={styles.amountValue}>₹{amount}</Text>
          <Text style={styles.amountDescription}>{description}</Text>
        </View>

        <View style={styles.methodsContainer}>
          <Text style={styles.sectionTitle}>Select Payment Method</Text>

          {paymentOptions.map((method) => (
            <View key={method.id} style={styles.methodCard}>
              <TouchableOpacity
                style={[
                  styles.methodButton,
                  selectedMethod === method.id && styles.methodButtonActive
                ]}
                onPress={() => {
                  setSelectedMethod(method.id);
                  setSelectedSubtype("");
                  if (method.id === 'upi') {
                    generateMockUPI();
                  }
                }}
              >
                <View style={[styles.methodIcon, { backgroundColor: method.color }]}>
                  <Icon name={method.icon} size={24} color="#FFF" />
                </View>
                <Text style={styles.methodName}>{method.name}</Text>
                <View style={styles.radioCircle}>
                  {selectedMethod === method.id && (
                    <View style={styles.selectedRb} />
                  )}
                </View>
              </TouchableOpacity>

              {renderSubtypes(method)}
            </View>
          ))}
        </View>

        {/* Render payment details inputs - THIS IS WHERE INPUTS WILL SHOW */}
        {renderPaymentDetailsInputs()}

      </ScrollView>

      <View style={styles.footer}>
        {/* 🔥 FIXED: Validation Messages */}
        <View style={styles.validationContainer}>
          {!selectedMethod && (
            <Text style={styles.validationError}>⚠️ Please select a payment method</Text>
          )}
          {selectedMethod &&
            selectedMethod !== 'cod' &&
            paymentOptions.find(m => m.id === selectedMethod)?.subtypes?.length > 0 &&
            !selectedSubtype && (
              <Text style={styles.validationError}>
                ⚠️ Please select a {paymentOptions.find(m => m.id === selectedMethod).name} option
              </Text>
            )}
          {selectedMethod === 'upi' && selectedSubtype === 'other_upi' && !upiId.trim() && (
            <Text style={styles.validationError}>⚠️ Please enter your UPI ID</Text>
          )}
        </View>

        {/* 🔥 FIXED: Pay Button with proper validation */}
        <TouchableOpacity
          style={[
            styles.payButton,
            // 🔥 FIX: Better validation for disabled state
            (!selectedMethod ||
              (selectedMethod !== 'cod' &&
                paymentOptions.find(m => m.id === selectedMethod)?.subtypes?.length > 0 &&
                !selectedSubtype) ||
              isProcessing ||
              (selectedMethod === 'upi' && selectedSubtype === 'other_upi' && !upiId.trim())
            ) && styles.payButtonDisabled
          ]}
          onPress={processPayment}
          disabled={
            !selectedMethod ||
            (selectedMethod !== 'cod' &&
              paymentOptions.find(m => m.id === selectedMethod)?.subtypes?.length > 0 &&
              !selectedSubtype) ||
            isProcessing ||
            (selectedMethod === 'upi' && selectedSubtype === 'other_upi' && !upiId.trim())
          }
        >
          <Text style={styles.payButtonText}>
            {isProcessing ? "Processing..." : `Pay ₹${amount}`}
          </Text>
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
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    backgroundColor: "#FFF",
    borderBottomWidth: 1,
    borderBottomColor: "#E0E0E0",
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
  },
  scrollView: {
    flex: 1,
    padding: 16,
  },
  amountCard: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 20,
    alignItems: "center",
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  amountLabel: {
    fontSize: 16,
    color: "#666",
    marginBottom: 8,
  },
  amountValue: {
    fontSize: 36,
    fontWeight: "700",
    color: "#007AFF",
    marginBottom: 8,
  },
  amountDescription: {
    fontSize: 14,
    color: "#888",
    textAlign: "center",
  },
  methodsContainer: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 16,
  },
  methodCard: {
    marginBottom: 12,
  },
  methodButton: {
    flexDirection: "row",
    alignItems: "center",
    padding: 12,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 8,
    backgroundColor: "#FFF",
  },
  methodButtonActive: {
    borderColor: "#007AFF",
    backgroundColor: "#F0F8FF",
  },
  methodIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  methodName: {
    flex: 1,
    fontSize: 16,
    color: "#333",
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: "#007AFF",
    alignItems: "center",
    justifyContent: "center",
  },
  selectedRb: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#007AFF",
  },
  subtypesContainer: {
    marginTop: 8,
    paddingLeft: 52,
  },
  subtypeLabel: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
  },
  subtypeButtons: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  subtypeButton: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 6,
    backgroundColor: "#FFF",
  },
  subtypeButtonActive: {
    borderColor: "#007AFF",
    backgroundColor: "#F0F8FF",
  },
  subtypeButtonText: {
    fontSize: 14,
    color: "#666",
    marginLeft: 4,
  },
  inputContainer: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  inputLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 12,
  },
  inputField: {
    borderWidth: 1,
    borderColor: "#E0E0E0",
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    marginBottom: 12,
    backgroundColor: "#F9F9F9",
  },
  rowInputs: {
    flexDirection: "row",
    marginBottom: 12,
  },
  inputNote: {
    fontSize: 12,
    color: "#666",
    fontStyle: "italic",
    marginTop: -8,
    marginBottom: 12,
  },
  infoText: {
    fontSize: 14,
    color: "#666",
    lineHeight: 20,
  },
  bankSelected: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1976D2",
    marginTop: 12,
  },
  warningText: {
    fontSize: 12,
    color: "#F44336",
    marginTop: 8,
  },
  testDataButton: {
    backgroundColor: "#E3F2FD",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 8,
  },
  testDataButtonText: {
    color: "#1976D2",
    fontWeight: "500",
    fontSize: 14,
  },
  simulationContainer: {
    backgroundColor: "#FFF",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  simulationTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#333",
    marginBottom: 12,
  },
  simulationButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  simButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: "center",
    marginHorizontal: 4,
  },
  successButton: {
    backgroundColor: "#4CAF50",
  },
  failureButton: {
    backgroundColor: "#F44336",
  },
  pendingButton: {
    backgroundColor: "#FF9800",
  },
  simButtonText: {
    color: "#FFF",
    fontWeight: "500",
    fontSize: 14,
  },
  testInfoCard: {
    backgroundColor: "#E3F2FD",
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  testInfoTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1976D2",
    marginBottom: 8,
  },
  testInfoText: {
    fontSize: 14,
    color: "#1976D2",
    marginBottom: 4,
  },
  footer: {
    padding: 16,
    backgroundColor: "#FFF",
    borderTopWidth: 1,
    borderTopColor: "#E0E0E0",
  },
  payButton: {
    backgroundColor: "#007AFF",
    borderRadius: 8,
    padding: 16,
    alignItems: "center",
  },
  payButtonDisabled: {
    backgroundColor: "#CCC",
  },
  payButtonText: {
    color: "#FFF",
    fontSize: 18,
    fontWeight: "600",
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F5F5F5",
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: "#666",
  },
  validationContainer: {
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  validationError: {
    color: "#F44336",
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 4,
  },
});

export default PaymentScreen;