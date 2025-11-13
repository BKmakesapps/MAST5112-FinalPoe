import React, { useState } from "react";
import {View, Text, TextInput, Pressable, FlatList, StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform, Alert, ScrollView,} from "react-native";

interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  course: string;
}

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
}

const App: React.FC = () => {
  // States
  const [screen, setScreen] = useState("Landing");
  const [filter, setFilter] = useState("All");
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [dishName, setDishName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("");
  const [course, setCourse] = useState("Starter");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [selectedDish, setSelectedDish] = useState<MenuItem | null>(null);

  // Add Dish (for the Chef)
  const handleAddDish = () => {
    if (!dishName.trim() || !price.trim()) {
      Alert.alert("Missing fields", "Please provide name and price.");
      return;
    }
    const parsed = parseFloat(price);
    if (isNaN(parsed)) {
      Alert.alert("Invalid price", "Enter a valid number for price.");
      return;
    }
    const newDish: MenuItem = {
      id: Date.now().toString(),
      name: dishName,
      description,
      price: parsed,
      course,
    };
    setMenuItems((prev) => [...prev, newDish]);
    setDishName("");
    setDescription("");
    setPrice("");
    setCourse("Starter");
    Alert.alert("Dish Added", `${newDish.name} added successfully.`);
  };

  // Remove Dish
  const handleRemoveDish = (id: string) => {
    setMenuItems((prev) => prev.filter((item) => item.id !== id));
  };

  // Add to Cart (for the Client)
  const handleAddToCart = (dish: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find((p) => p.id === dish.id);
      if (existing) {
        return prev.map((item) =>
          item.id === dish.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { id: dish.id, name: dish.name, price: dish.price, quantity: 1 }];
    });
    Alert.alert("Added to Cart", `${dish.name} has been added to your cart.`);
  };

  // Change Quantity in the Cart
  const updateQuantity = (id: string, change: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: Math.max(0, item.quantity + change) } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  // Place Order
  const handlePlaceOrder = () => {
    if (cart.length === 0) {
      Alert.alert("Cart is empty", "Add items before placing an order.");
      return;
    }
    setOrders((prev) => [...prev, ...cart]);
    setCart([]);
    Alert.alert("Order placed!", "Your order has been sent to the chef.");
    setScreen("Landing");
  };

  // Chef Login
  const handleLogin = () => {
    if (username === "chef" && password === "1234") {
      setScreen("ChefHome");
      setUsername("");
      setPassword("");
    } else {
      Alert.alert("Invalid Login", "Username: chef | Password: 1234");
    }
  };

  // Filtered Menu
  const filteredItems =
    filter === "All" ? menuItems : menuItems.filter((item) => item.course === filter);

  // Average Price
  const averagePrice =
    menuItems.length > 0
      ? (menuItems.reduce((sum, i) => sum + i.price, 0) / menuItems.length).toFixed(2)
      : "0.00";

  // Reusable Button
  const CustomButton = ({
    title,
    onPress,
    type = "primary",
  }: {
    title: string;
    onPress: () => void;
    type?: "primary" | "accent";
  }) => (
    <Pressable
      style={[styles.button, type === "accent" ? styles.accentButton : styles.primaryButton]}
      onPress={onPress}
    >
      <Text style={styles.buttonText}>{title}</Text>
    </Pressable>
  );

  // SCREENS

  // Landing
  if (screen === "Landing") {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.title}>Christoffel Kitchen</Text>
        <Text style={styles.subtitle}>A Personalised Culinary Experience</Text>
        <CustomButton title="View Menu" onPress={() => setScreen("ClientMenu")} />
        <CustomButton title="Chef Login" onPress={() => setScreen("ChefLogin")} type="accent" />
      </SafeAreaView>
    );
  }

  // Client Menu
  if (screen === "ClientMenu") {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.title}>Client Menu</Text>
        <Text style={styles.label}>Filter by Course:</Text>

        <View style={styles.row}>
          {["All", "Starter", "Main", "Dessert"].map((option) => (
            <Pressable
              key={option}
              style={[styles.filterButton, filter === option && styles.filterButtonSelected]}
              onPress={() => setFilter(option)}
            >
              <Text style={[styles.filterText, filter === option && styles.filterTextSelected]}>
                {option}
              </Text>
            </Pressable>
          ))}
        </View>

        <Text style={styles.averageText}>Average Dish Price: {averagePrice}</Text>

        <FlatList
          data={filteredItems}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={<Text style={styles.emptyText}>No dishes yet.</Text>}
          renderItem={({ item }) => (
            <View style={styles.item}>
              <Text style={styles.itemName}>{item.name}</Text>
              {item.description ? <Text>{item.description}</Text> : null}
              <Text>Course: {item.course}</Text>
              <Text>Price: R{item.price.toFixed(2)}</Text>
              <CustomButton
                title="View Dish"
                onPress={() => {
                  setSelectedDish(item);
                  setScreen("DishDetails");
                }}
              />
            </View>
          )}
        />
        <CustomButton title="View Cart" onPress={() => setScreen("Cart")} />
        <CustomButton title="Back" onPress={() => setScreen("Landing")} type="accent" />
      </SafeAreaView>
    );
  }

  // Dish Details Screen
  if (screen === "DishDetails" && selectedDish) {
    return (
      <SafeAreaView style={styles.container}>
        <View>
          <Text style={styles.title}>{selectedDish.name}</Text>
          <Text style={styles.subtitle}>{selectedDish.description}</Text>
          <Text>Course: {selectedDish.course}</Text>
          <Text>Price: R{selectedDish.price.toFixed(2)}</Text>
          <CustomButton title="Add to Cart" onPress={() => handleAddToCart(selectedDish)} />
          <CustomButton title="Back to Menu" onPress={() => setScreen("ClientMenu")} type="accent" />
        </View>
      </SafeAreaView>

    );
  }

  // Cart Screen (uses updateQuantity and handlePlaceOrder)
  if (screen === "Cart") {
    const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.title}>Your Cart</Text>

        <FlatList
          data={cart}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={<Text style={styles.emptyText}>Cart is empty.</Text>}
          renderItem={({ item }) => (
            <View style={styles.item}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text>Price: R{item.price.toFixed(2)}</Text>

              <View style={styles.quantityRow}>
                <Pressable style={styles.qtyButton} onPress={() => updateQuantity(item.id, -1)}>
                  <Text style={styles.qtyText}>-</Text>
                </Pressable>

                <Text style={styles.qtyValue}>{item.quantity}</Text>

                <Pressable style={styles.qtyButton} onPress={() => updateQuantity(item.id, 1)}>
                  <Text style={styles.qtyText}>+</Text>
                </Pressable>
              </View>

              <Text>Total: R{(item.price * item.quantity).toFixed(2)}</Text>
            </View>
          )}
        />

        <Text style={styles.total}>Total: R{total.toFixed(2)}</Text>

        <CustomButton title="Place Order" onPress={handlePlaceOrder} />
        <CustomButton title="Back to Menu" onPress={() => setScreen("ClientMenu")} type="accent" />
      </SafeAreaView>
    );
  }

  // Chef Login
  if (screen === "ChefLogin") {
    return (
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <Text style={styles.title}>Chef Login</Text>
          <TextInput style={styles.input} placeholder="Username" value={username} onChangeText={setUsername} />
          <TextInput style={styles.input} placeholder="Password" value={password} secureTextEntry onChangeText={setPassword} />
          <CustomButton title="Login" onPress={handleLogin} />
          <Text style={styles.credentials}>Username: chef | Password: 1234</Text>
          <CustomButton title="Back" onPress={() => setScreen("Landing")} type="accent" />
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  // Chef Home Screen
  if (screen === "ChefHome") {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.title}>Chef Dashboard</Text>
        <Text style={styles.averageText}>Average Dish Price: {averagePrice}</Text>
        <CustomButton title="All Dishes" onPress={() => setScreen("AllDishes")} />
        <CustomButton title="View Orders" onPress={() => setScreen("ChefOrders")} />
        <CustomButton title="Logout" onPress={() => setScreen("Landing")} type="accent" />
      </SafeAreaView>
    );
  }

  // All Dishes Screen
  if (screen === "AllDishes") {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.title}>All Dishes</Text>
        <FlatList
          data={menuItems}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={<Text style={styles.emptyText}>No dishes added yet.</Text>}
          renderItem={({ item }) => (
            <View style={styles.item}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text>Course: {item.course}</Text>
              <Text>Price: R{item.price.toFixed(2)}</Text>
              <CustomButton
                title="View/Edit"
                onPress={() => {
                  setSelectedDish(item);
                  // Pre-fill management fields with selected dish values
                  setDishName(item.name);
                  setDescription(item.description);
                  setPrice(item.price.toString());
                  setCourse(item.course);
                  setScreen("DishManagement");
                }}
              />
            </View>
          )}
        />
        <CustomButton title="Add Dish" onPress={() => {
          // clear management fields for fresh add
          setSelectedDish(null);
          setDishName("");
          setDescription("");
          setPrice("");
          setCourse("Starter");
          setScreen("DishManagement");
        }} />
        <CustomButton title="Back" onPress={() => setScreen("ChefHome")} type="accent" />
      </SafeAreaView>
    );
  }

  if (screen === "DishManagement") {
  const handleSaveChanges = () => {
    if (!selectedDish) {
      handleAddDish();
      return;
    }
    if (!dishName.trim() || !price.trim()) {
      Alert.alert("Missing fields", "Please provide name and price.");
      return;
    }
    const parsed = parseFloat(price);
    if (isNaN(parsed)) {
      Alert.alert("Invalid price", "Enter a valid number for price.");
      return;
    }
    setMenuItems((prev) =>
      prev.map((m) =>
        m.id === selectedDish.id
          ? { ...m, name: dishName, description, price: parsed, course }
          : m
      )
    );
    setSelectedDish(null);
    setDishName("");
    setDescription("");
    setPrice("");
    setCourse("Starter");
    Alert.alert("Saved", "Dish updated successfully.");
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <FlatList
          data={menuItems}
          keyExtractor={(item) => item.id}
          nestedScrollEnabled
          ListHeaderComponent={
            <>
              <Text style={styles.title}>Dish Management</Text>

              <TextInput
                style={styles.input}
                placeholder="Dish Name"
                value={dishName}
                onChangeText={setDishName}
              />
              <TextInput
                style={styles.input}
                placeholder="Description"
                value={description}
                onChangeText={setDescription}
              />
              <TextInput
                style={styles.input}
                placeholder="Price"
                keyboardType="numeric"
                value={price}
                onChangeText={setPrice}
              />

              <Text style={styles.label}>Select Course:</Text>
              <View style={styles.row}>
                {["Starter", "Main", "Dessert"].map((option) => (
                  <Pressable
                    key={option}
                    style={[
                      styles.filterButton,
                      course === option && styles.filterButtonSelected,
                    ]}
                    onPress={() => setCourse(option)}
                  >
                    <Text
                      style={[
                        styles.filterText,
                        course === option && styles.filterTextSelected,
                      ]}
                    >
                      {option}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <CustomButton
                title={selectedDish ? "Save Changes" : "Add Dish"}
                onPress={handleSaveChanges}
              />
              {selectedDish ? (
                <CustomButton
                  title="Delete Dish"
                  onPress={() => {
                    handleRemoveDish(selectedDish.id);
                    setSelectedDish(null);
                    setDishName("");
                    setDescription("");
                    setPrice("");
                    setCourse("Starter");
                  }}
                  type="accent"
                />
              ) : null}

              <Text style={[styles.label, { marginTop: 12 }]}>
                Existing Dishes
              </Text>
            </>
          }
          renderItem={({ item }) => (
            <View style={styles.item}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text>Course: {item.course}</Text>
              <Text>Price: R{item.price.toFixed(2)}</Text>
              <View
                style={{ flexDirection: "row", justifyContent: "space-between" }}
              >
                <CustomButton
                  title="Edit"
                  onPress={() => {
                    setSelectedDish(item);
                    setDishName(item.name);
                    setDescription(item.description);
                    setPrice(item.price.toString());
                    setCourse(item.course);
                  }}
                />
                <CustomButton
                  title="Delete"
                  onPress={() => handleRemoveDish(item.id)}
                  type="accent"
                />
              </View>
            </View>
          )}
          ListFooterComponent={
            <CustomButton
              title="Back to All Dishes"
              onPress={() => setScreen("AllDishes")}
              type="accent"
            />
          }
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

  // Chef's Orders
  if (screen === "ChefOrders") {
    const totalAmount = orders.reduce((sum, order) => sum + order.price * order.quantity, 0);
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.title}>Client Orders</Text>
        <FlatList
          data={orders}
          keyExtractor={(item, index) => index.toString()}
          ListEmptyComponent={<Text style={styles.emptyText}>No orders yet.</Text>}
          renderItem={({ item }) => (
            <View style={styles.item}>
              <Text style={styles.itemName}>{item.name}</Text>
              <Text>Qty: {item.quantity}</Text>
              <Text>Total: R{(item.price * item.quantity).toFixed(2)}</Text>
            </View>
          )}
        />
        <Text style={styles.total}>Total to be Paid: R{totalAmount.toFixed(2)}</Text>
        <CustomButton title="Back to Chef Menu" onPress={() => setScreen("ChefHome")} />
      </SafeAreaView>
    );
  }

  return null;
};

//STYLES
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#ffffff",
    padding: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#1b5e20",
    textAlign: "center",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 20,
    color: "#333",
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 8,
    marginBottom: 10,
    borderRadius: 8,
  },
  label: {
    fontWeight: "bold",
    marginVertical: 5,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 15,
  },
  filterButton: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#4caf50",
    padding: 8,
    marginHorizontal: 3,
    borderRadius: 5,
    alignItems: "center",
  },
  filterButtonSelected: {
    backgroundColor: "#4caf50",
  },
  filterText: {
    color: "#000",
  },
  filterTextSelected: {
    color: "#fff",
    fontWeight: "bold",
  },
  averageText: {
    textAlign: "center",
    fontSize: 14,
    marginBottom: 10,
    color: "#1b5e20",
    fontWeight: "600",
  },
  button: {
    padding: 10,
    borderRadius: 8,
    marginVertical: 5,
    alignItems: "center",
  },
  primaryButton: {
    backgroundColor: "#4caf50",
  },
  accentButton: {
    backgroundColor: "#9e1616ff",
  },
  buttonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  item: {
    backgroundColor: "#f9fff9",
    padding: 12,
    marginBottom: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  itemName: {
    fontWeight: "bold",
    color: "#1b5e20",
    marginBottom: 6,
  },
  total: {
    fontWeight: "bold",
    marginVertical: 10,
    fontSize: 16,
    textAlign: "center",
  },
  credentials: {
    fontSize: 12,
    color: "#555",
    textAlign: "right",
    marginTop: 5,
  },
  emptyText: {
    textAlign: "center",
    color: "#777",
    marginTop: 20,
  },
  quantityRow: {
    flexDirection: "row",
    alignItems: "center",
    marginVertical: 8,
  },
  qtyButton: {
    backgroundColor: "#4caf50",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 5,
  },
  qtyText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  qtyValue: {
    marginHorizontal: 10,
    fontSize: 16,
    fontWeight: "bold",
  },
});

export default App;
