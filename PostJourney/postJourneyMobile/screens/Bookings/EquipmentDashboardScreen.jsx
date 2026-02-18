import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  RefreshControl,
  Image,
  Modal,
  ActivityIndicator,
} from "react-native";
import Icon from "react-native-vector-icons/MaterialIcons";
import axios from "axios";
import { useFocusEffect } from "@react-navigation/native";
import { useAuth } from "../../context/AuthContext";

export default function EquipmentDashboardScreen({ route, navigation }) {
  // Get providerId from route params OR from auth context
  const routeProviderId = route.params?.providerId;
  const { user } = useAuth();
  const authProviderId = user?.userId;
  
  // FIXED: Use providerId from params or auth context
  const providerId = routeProviderId || authProviderId;
  
  const [equipmentList, setEquipmentList] = useState([]);
  const [pendingFeeEquipment, setPendingFeeEquipment] = useState([]);
  const [activeTab, setActiveTab] = useState("listed"); // "listed" or "pending"
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [imageModalVisible, setImageModalVisible] = useState(false);

  const BASE_URL = "http://172.16.230.150:5000";

  // Debug log
  console.log("🔍 EquipmentDashboardScreen - providerId:", providerId);

  // Fetch equipment function
  const fetchEquipment = async () => {
    try {
      if (!providerId) {
        Alert.alert("Error", "Provider ID not found. Please login again.");
        navigation.goBack();
        return;
      }

      console.log("🔍 Fetching equipment for provider:", providerId);
      
      // Fetch listed equipment (with paid fee)
      const listedRes = await axios.get(
        `${BASE_URL}/equipment/provider/${providerId}/listed`
      );

      console.log("📥 Listed equipment response:", listedRes.data);

      // Fetch pending fee equipment
      const pendingRes = await axios.get(
        `${BASE_URL}/equipment/provider/${providerId}/pending-fee`
      );

      console.log("📥 Pending fee equipment response:", pendingRes.data);

      // Add full URL to image paths for listed equipment
      const listedWithFullUrls = (listedRes.data.equipment || []).map(item => ({
        ...item,
        imageUrl: item.imageUrl
          ? `${BASE_URL}${item.imageUrl}`
          : null,
        status: "listed"
      }));

      // Add full URL to image paths for pending equipment
      const pendingWithFullUrls = (pendingRes.data.equipment || []).map(item => ({
        ...item,
        imageUrl: item.imageUrl
          ? `${BASE_URL}${item.imageUrl}`
          : null,
        status: "pending",
        listingFee: item.listingFeeAmount || (item.pricePerDay * 0.05)
      }));

      setEquipmentList(listedWithFullUrls);
      setPendingFeeEquipment(pendingWithFullUrls);

    } catch (err) {
      console.error("❌ Error fetching equipment:", err);
      
      // Fallback to old endpoint if new ones don't exist
      try {
        const fallbackRes = await axios.get(
          `${BASE_URL}/equipment/provider/${providerId}`
        );
        
        if (fallbackRes.data.success) {
          // Filter based on listingFeePaid
          const allEquipment = (fallbackRes.data.equipment || []);
          const listed = allEquipment.filter(item => item.listingFeePaid && item.isListed);
          const pending = allEquipment.filter(item => !item.listingFeePaid || !item.isListed);
          
          const listedWithFullUrls = listed.map(item => ({
            ...item,
            imageUrl: item.imageUrl
              ? `${BASE_URL}${item.imageUrl}`
              : null,
            status: "listed"
          }));

          const pendingWithFullUrls = pending.map(item => ({
            ...item,
            imageUrl: item.imageUrl
              ? `${BASE_URL}${item.imageUrl}`
              : null,
            status: "pending",
            listingFee: item.listingFeeAmount || (item.pricePerDay * 0.05)
          }));

          setEquipmentList(listedWithFullUrls);
          setPendingFeeEquipment(pendingWithFullUrls);
        }
      } catch (fallbackErr) {
        console.error("❌ Fallback fetch failed:", fallbackErr);
        Alert.alert("Error", "Failed to load equipment");
        setEquipmentList([]);
        setPendingFeeEquipment([]);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  // Load equipment on focus
  useFocusEffect(
    useCallback(() => {
      if (providerId) {
        fetchEquipment();
      }
    }, [providerId])
  );

  // Manual refresh
  const onRefresh = () => {
    setRefreshing(true);
    fetchEquipment();
  };

  const handlePayFee = (equipment) => {
    Alert.alert(
      "Pay Listing Fee",
      `Pay 5% listing fee (₹${equipment.listingFee?.toFixed(2) || (equipment.pricePerDay * 0.05).toFixed(2)}) to list this equipment?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Pay Now",
          onPress: () => {
            navigation.navigate("PaymentScreen", {
              type: "listing_fee",
              amount: equipment.listingFee || (equipment.pricePerDay * 0.05),
              equipmentId: equipment._id,
              providerId: providerId,
            });
          }
        }
      ]
    );
  };

  const renderItem = ({ item }) => (
    <View style={styles.card}>
      {/* Image Section with click to view fullscreen */}
      <TouchableOpacity
        onPress={() => {
          if (item.imageUrl) {
            setSelectedImage(item.imageUrl);
            setImageModalVisible(true);
          }
        }}
      >
        {item.imageUrl ? (
          <Image
            source={{ uri: item.imageUrl }}
            style={styles.image}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.imagePlaceholder}>
            <Text style={styles.placeholderText}>No Image</Text>
          </View>
        )}
      </TouchableOpacity>

      {/* Info Section */}
      <View style={styles.info}>
        <Text style={styles.name}>{item.equipmentName}</Text>
        <Text style={styles.description} numberOfLines={2}>
          {item.description}
        </Text>

        <View style={styles.row}>
          <Text style={styles.stock}>
            Stock: <Text style={styles.stockNumber}>{item.stock}</Text>
          </Text>
          <Text style={styles.price}>₹ {item.pricePerDay} / day</Text>
        </View>

        {/* Show status badge */}
        {item.status === "pending" ? (
          <View style={styles.pendingBadge}>
            <Text style={styles.pendingText}>
              ⚠️ Pending Listing Fee: ₹{(item.listingFee || (item.pricePerDay * 0.05)).toFixed(2)}
            </Text>
          </View>
        ) : item.stock > 0 ? (
          <Text style={styles.available}>✓ Available & Listed</Text>
        ) : (
          <Text style={styles.outOfStock}>✗ Out of Stock</Text>
        )}

        {/* Action Buttons */}
        <View style={styles.buttonRow}>
          {item.status === "pending" ? (
            <TouchableOpacity
              style={styles.payFeeBtn}
              onPress={() => handlePayFee(item)}
            >
              <Text style={styles.payFeeText}>Pay Fee</Text>
            </TouchableOpacity>
          ) : (
            <>
              <TouchableOpacity
                style={styles.editBtn}
                onPress={() => navigation.navigate("EditEquipment", {
                  equipment: item
                })}
              >
                <Text style={styles.editText}>Edit</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => handleDelete(item._id)}
              >
                <Text style={styles.deleteText}>Delete</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </View>
    </View>
  );

  const handleDelete = async (id) => {
    Alert.alert(
      "Delete Equipment",
      "Are you sure you want to delete this equipment?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const res = await axios.delete(`${BASE_URL}/equipment/delete/${id}`);
              if (res.data.success) {
                Alert.alert("Success", "Equipment deleted successfully");
                fetchEquipment(); // Refresh list
              }
            } catch (err) {
              Alert.alert("Error", "Failed to delete equipment");
            }
          }
        }
      ]
    );
  };

  // Current list based on active tab
  const currentList = activeTab === "listed" ? equipmentList : pendingFeeEquipment;

  // Handle back button - navigate to ServiceProviderDashboard
// In EquipmentDashboardScreen.js, update the handleBack function:
const handleBack = () => {
  console.log("Navigating back to ServiceProviderDashboard");
  
  // Check if we have the necessary params from navigation route
  const routeParams = route.params || {};
  
  if (routeParams.userId) {
    // If we have the params from the original navigation, pass them back
    navigation.navigate("ServiceProviderDashboard", {
      userId: routeParams.userId,
      userName: routeParams.userName,
      userEmail: routeParams.userEmail,
    });
  } else if (authProviderId) {
    // If not, use auth context and fetch user info
    // You might need to fetch user details from your backend
    navigation.navigate("ServiceProviderDashboard", {
      userId: authProviderId,
      userName: user?.name || "User",
      userEmail: user?.email || "N/A",
    });
  } else {
    // If no user info available, go back with minimal params
    navigation.navigate("ServiceProviderDashboard");
  }
};

  return (
    <View style={styles.container}>
      {/* Header with back button */}
      <View style={styles.headerContainer}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={handleBack}
        >
          <Icon name="arrow-back" size={24} color="#1e293b" />
        </TouchableOpacity>
        <Text style={styles.header}>My Equipment</Text>
        <View style={styles.headerSpacer} />
      </View>

      {/* Tab Navigation */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === "listed" && styles.activeTab]}
          onPress={() => setActiveTab("listed")}
        >
          <Text style={[styles.tabText, activeTab === "listed" && styles.activeTabText]}>
            Listed ({equipmentList.length})
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.tab, activeTab === "pending" && styles.activeTab]}
          onPress={() => setActiveTab("pending")}
        >
          <Text style={[styles.tabText, activeTab === "pending" && styles.activeTabText]}>
            Pending Fee ({pendingFeeEquipment.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Show count */}
      {!loading && currentList.length > 0 && (
        <Text style={styles.countText}>
          {activeTab === "listed" ? "Listed" : "Pending Fee"}: {currentList.length} item{currentList.length !== 1 ? 's' : ''}
        </Text>
      )}

      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2563eb" />
          <Text style={styles.loadingText}>Loading equipment...</Text>
        </View>
      ) : currentList.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.empty}>
            {activeTab === "listed" 
              ? "No listed equipment yet" 
              : "No pending fee equipment"}
          </Text>
          <Text style={styles.emptySubtext}>
            {activeTab === "listed"
              ? "Pay listing fee to list your equipment"
              : "All equipment fees are paid"}
          </Text>
          <TouchableOpacity onPress={fetchEquipment} style={styles.retryBtn}>
            <Text style={styles.retryText}>Refresh</Text>
          </TouchableOpacity>
        </View>
      ) : null}

      <FlatList
        data={currentList}
        keyExtractor={(item) => item._id}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={["#2563eb"]}
          />
        }
        ListEmptyComponent={
          !loading && currentList.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.empty}>
                {activeTab === "listed" 
                  ? "No listed equipment yet" 
                  : "No pending fee equipment"}
              </Text>
              <Text style={styles.emptySubtext}>
                {activeTab === "listed"
                  ? "Pay listing fee to list your equipment"
                  : "All equipment fees are paid"}
              </Text>
            </View>
          ) : null
        }
      />

      {/* ➕ ADD EQUIPMENT BUTTON */}
      <TouchableOpacity
        style={styles.addBtn}
        onPress={() =>
          navigation.navigate("AddEquipment", {
            providerId,
          })
        }
      >
        <Text style={styles.addText}>+ Add Equipment</Text>
      </TouchableOpacity>

      {/* Fullscreen Image Modal */}
      <Modal
        visible={imageModalVisible}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setImageModalVisible(false)}
      >
        <TouchableOpacity
          style={styles.modalContainer}
          activeOpacity={1}
          onPress={() => setImageModalVisible(false)}
        >
          <View style={styles.modalContent}>
            {selectedImage && (
              <Image
                source={{ uri: selectedImage }}
                style={styles.fullImage}
                resizeMode="contain"
              />
            )}
            <TouchableOpacity
              style={styles.closeButton}
              onPress={() => setImageModalVisible(false)}
            >
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f8fafc"
  },
  // HEADER STYLES - ADD THESE
  headerContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 15,
    backgroundColor: "#fff",
    borderBottomWidth: 1,
    borderBottomColor: "#e2e8f0",
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1e293b",
    textAlign: "center",
    flex: 1,
  },
  headerSpacer: {
    width: 40,
  },
  // END HEADER STYLES
  
  tabContainer: {
    flexDirection: "row",
    margin: 16,
    marginTop: 10,
    backgroundColor: "#e2e8f0",
    borderRadius: 8,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    alignItems: "center",
    borderRadius: 6,
  },
  activeTab: {
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tabText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#64748b",
  },
  activeTabText: {
    color: "#2563eb",
  },
  countText: {
    textAlign: "center",
    color: "#64748b",
    marginBottom: 10,
    fontSize: 14,
  },
  card: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 12,
    marginHorizontal: 16,
    marginBottom: 12,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    overflow: "hidden",
  },
  image: {
    width: 100,
    height: 100,
    backgroundColor: "#e5e7eb",
  },
  imagePlaceholder: {
    width: 100,
    height: 100,
    backgroundColor: "#e5e7eb",
    justifyContent: "center",
    alignItems: "center",
  },
  placeholderText: {
    color: "#94a3b8",
    fontSize: 12,
  },
  info: {
    flex: 1,
    padding: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1e293b",
    marginBottom: 4,
  },
  description: {
    fontSize: 13,
    color: "#64748b",
    marginBottom: 8,
    lineHeight: 18,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  stock: {
    fontSize: 14,
    color: "#475569",
  },
  stockNumber: {
    fontWeight: "700",
    color: "#1e293b",
  },
  price: {
    fontWeight: "700",
    fontSize: 15,
    color: "#16a34a",
  },
  pendingBadge: {
    backgroundColor: "#fef3c7",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: "#f59e0b",
  },
  pendingText: {
    color: "#92400e",
    fontSize: 12,
    fontWeight: "600",
  },
  available: {
    color: "#16a34a",
    fontWeight: "600",
    fontSize: 13,
    marginBottom: 8,
  },
  outOfStock: {
    color: "#dc2626",
    fontWeight: "600",
    fontSize: 13,
    marginBottom: 8,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 8,
  },
  editBtn: {
    backgroundColor: "#3b82f6",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  editText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  deleteBtn: {
    backgroundColor: "#ef4444",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  deleteText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "600",
  },
  payFeeBtn: {
    backgroundColor: "#f59e0b",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    flex: 1,
    alignItems: "center",
  },
  payFeeText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600",
  },
  listContent: {
    paddingBottom: 120,
    paddingTop: 10,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 50,
    paddingHorizontal: 16,
  },
  empty: {
    textAlign: "center",
    fontSize: 16,
    color: "#64748b",
    marginBottom: 10,
  },
  emptySubtext: {
    textAlign: "center",
    fontSize: 14,
    color: "#94a3b8",
    marginBottom: 20,
  },
  retryBtn: {
    backgroundColor: "#2563eb",
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 10,
  },
  retryText: {
    color: "#fff",
    fontWeight: "600",
  },
  addBtn: {
    position: "absolute",
    bottom: 20,
    left: 20,
    right: 20,
    backgroundColor: "#2563eb",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    elevation: 5,
    marginHorizontal: 16,
  },
  addText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 50,
  },
  loadingText: {
    marginTop: 10,
    color: "#64748b",
  },
  // Fullscreen Image Modal Styles
  modalContainer: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.9)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "100%",
    height: "80%",
    justifyContent: "center",
    alignItems: "center",
  },
  fullImage: {
    width: "100%",
    height: "100%",
  },
  closeButton: {
    position: "absolute",
    top: 40,
    right: 20,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  closeButtonText: {
    color: "#fff",
    fontSize: 20,
    fontWeight: "bold",
  },
});