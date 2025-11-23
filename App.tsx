// App.tsx
import React, { useEffect, useRef, useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  ImageBackground,
} from "react-native";
import BouncyCheckbox from "react-native-bouncy-checkbox";
import { Formik } from "formik";
import * as Yup from "yup";

/**
 * Validation: transform empty string -> undefined so Yup.number() works with TextInput
 */
const PasswordSchema = Yup.object().shape({
  passwordLength: Yup.number()
    .transform((value, original) => {
      return original === "" ? undefined : value;
    })
    .typeError("Please enter a number")
    .min(4, "Minimum is 4")
    .max(16, "Maximum is 16")
    .required("Length is required"),
});

export default function App() {
  const [password, setPassword] = useState("");
  const [isPassGenerated, setIsPassGenerated] = useState(false);

  const [lowerCase, setLowerCase] = useState(true);
  const [upperCase, setUpperCase] = useState(false);
  const [numbers, setNumbers] = useState(false);
  const [symbols, setSymbols] = useState(false);

  const [message, setMessage] = useState("");
  const messageTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (messageTimeoutRef.current) {
        clearTimeout(messageTimeoutRef.current);
      }
    };
  }, []);

  const showMessage = (msg: string, duration = 2000) => {
    setMessage(msg);
    if (messageTimeoutRef.current) {
      clearTimeout(messageTimeoutRef.current);
    }
    messageTimeoutRef.current = setTimeout(() => {
      setMessage("");
      messageTimeoutRef.current = null;
    }, duration) as unknown as number;
  };

  const generatePasswordString = (passwordLength: number) => {
    let characterList = "";

    const upperCaseChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lowerCaseChars = "abcdefghijklmnopqrstuvwxyz";
    const digitChars = "0123456789";
    const specialChars = "!@#$%^&*()_+[]{}|;:,.<>?";

    if (upperCase) characterList += upperCaseChars;
    if (lowerCase) characterList += lowerCaseChars;
    if (numbers) characterList += digitChars;
    if (symbols) characterList += specialChars;

    if (!characterList) {
      showMessage("Select at least one option");
      return;
    }

    const passwordResult = createPassword(characterList, passwordLength);
    setPassword(passwordResult);
    setIsPassGenerated(true);
    showMessage("Password generated");
  };

  // Fixed: use Math.floor for index
  const createPassword = (characters: string, passwordLength: number) => {
    let result = "";
    const len = characters.length;
    for (let i = 0; i < passwordLength; i++) {
      const characterIndex = Math.floor(Math.random() * len);
      result += characters.charAt(characterIndex);
    }
    return result;
  };

  const resetPasswordState = (resetForm?: () => void) => {
    setPassword("");
    setIsPassGenerated(false);
    setLowerCase(true);
    setUpperCase(false);
    setNumbers(false);
    setSymbols(false);
    if (resetForm) resetForm();
    showMessage("");
  };

  return (
    // ImageBackground wraps the entire UI. Put your image at ./assets/bg.jpg
    <ImageBackground
      source={require("./assets/bg.jpg")}
      style={styles.background}
      resizeMode="cover"
    >
      {/* Optional dark overlay for better contrast */}
      <View style={styles.overlay} />

      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
        <SafeAreaView style={styles.container}>
          <View style={styles.cardContainer}>
            <Text style={styles.title}>Password Generator</Text>

            <Formik
              initialValues={{ passwordLength: "" }}
              validationSchema={PasswordSchema}
              onSubmit={(values) => {
                const length = Number(values.passwordLength);
                generatePasswordString(length);
              }}
            >
              {({ values, errors, touched, isValid, handleChange, handleSubmit, handleReset }) => {
                const charTypeSelected = lowerCase || upperCase || numbers || symbols;
                const generateDisabled = !isValid || !charTypeSelected;

                return (
                  <>
                    <View style={styles.fieldRow}>
                      <View style={styles.fieldLabel}>
                        <Text style={styles.label}>Password Length</Text>
                        {touched.passwordLength && errors.passwordLength ? (
                          <Text style={styles.errorText}>{errors.passwordLength}</Text>
                        ) : (
                          <Text style={styles.hintText}>4–16</Text>
                        )}
                      </View>

                      <TextInput
                        style={styles.input}
                        value={String(values.passwordLength)}
                        onChangeText={handleChange("passwordLength")}
                       
                        placeholderTextColor="#555"
                        keyboardType="numeric"
                        maxLength={2}
                        accessibilityLabel="Password length"
                      />
                    </View>

                    <View style={styles.optionRow}>
                      <Text style={styles.optionLabel}>Include lowercase</Text>
                      <View style={styles.checkboxWrapper}>
                        <BouncyCheckbox
                          useBuiltInState={false}
                          isChecked={lowerCase}
                          onPress={() => setLowerCase((p) => !p)}
                          fillColor="#2ecc71"
                          iconStyle={styles.icon}
                          textStyle={{ textDecorationLine: "none" }}
                          accessibilityLabel="Include lowercase"
                        />
                      </View>
                    </View>

                    <View style={styles.optionRow}>
                      <Text style={styles.optionLabel}>Include Uppercase</Text>
                      <View style={styles.checkboxWrapper}>
                        <BouncyCheckbox
                          useBuiltInState={false}
                          isChecked={upperCase}
                          onPress={() => setUpperCase((p) => !p)}
                          fillColor="#f1c40f"
                          iconStyle={styles.icon}
                          textStyle={{ textDecorationLine: "none" }}
                          accessibilityLabel="Include uppercase"
                        />
                      </View>
                    </View>

                    <View style={styles.optionRow}>
                      <Text style={styles.optionLabel}>Include Numbers</Text>
                      <View style={styles.checkboxWrapper}>
                        <BouncyCheckbox
                          useBuiltInState={false}
                          isChecked={numbers}
                          onPress={() => setNumbers((p) => !p)}
                          fillColor="#9b59b6"
                          iconStyle={styles.icon}
                          textStyle={{ textDecorationLine: "none" }}
                          accessibilityLabel="Include numbers"
                        />
                      </View>
                    </View>

                    <View style={styles.optionRow}>
                      <Text style={styles.optionLabel}>Include Symbols</Text>
                      <View style={styles.checkboxWrapper}>
                        <BouncyCheckbox
                          useBuiltInState={false}
                          isChecked={symbols}
                          onPress={() => setSymbols((p) => !p)}
                          fillColor="#ff6b81"
                          iconStyle={styles.icon}
                          textStyle={{ textDecorationLine: "none" }}
                          accessibilityLabel="Include symbols"
                        />
                      </View>
                    </View>

                    <View style={styles.actionsRow}>
                      <TouchableOpacity
                        onPress={() => handleSubmit()}
                        disabled={generateDisabled}
                        style={[styles.primaryBtn, generateDisabled && styles.primaryBtnDisabled]}
                        accessibilityRole="button"
                        accessibilityState={{ disabled: generateDisabled }}
                      >
                        <Text style={[styles.primaryBtnText, generateDisabled && styles.primaryBtnTextDisabled]}>
                          Generate
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => {
                          handleReset();
                          resetPasswordState(() => {});
                        }}
                        style={styles.secondaryBtn}
                        accessibilityRole="button"
                      >
                        <Text style={styles.secondaryBtnText}>Reset</Text>
                      </TouchableOpacity>
                    </View>
                  </>
                );
              }}
            </Formik>
          </View>

       
          {isPassGenerated && (
            <View style={[styles.cardContainer, styles.resultCard]}>
              <Text style={styles.subTitle}>Result</Text>

              <View style={styles.passwordBox}>
                <Text selectable style={styles.passwordText}>
                  {password}
                </Text>
              </View>

              {message !== "" && <Text style={styles.messageText}>{message}</Text>}
            </View>
          )}

          {!isPassGenerated && message !== "" && <Text style={[styles.messageText, { marginTop: 8 }]}>{message}</Text>}
        </SafeAreaView>
      </ScrollView>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({

  background: { flex: 1, width: "100%", height: "100%" },
 
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.25)",
  },

  scroll: { flexGrow: 1 },
  container: {
    flex: 1,
    padding: 16,
   
    backgroundColor: "transparent",
  },
  cardContainer: {
    backgroundColor: "rgba(255, 255, 255, 0.81)",
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    elevation: 2,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  title: { fontSize: 24, fontWeight: "700", marginBottom: 8, color: "#111827" },
  subTitle: { fontSize: 20, fontWeight: "600", color: "#111827" },
  hintText: { fontSize: 12, color: "#6b7280" },
  fieldRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  fieldLabel: { flex: 1, paddingRight: 8 },
  label: { fontSize: 14, fontWeight: "600", color: "#111827" },
  input: {
    width: 80,
    backgroundColor: "#ffffffff",
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: "#e5e7eb",
    textAlign: "center",
    fontSize: 16,
  },
  errorText: { color: "#ef4444", fontSize: 12, marginTop: 4 },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  optionLabel: { fontSize: 15, color: "#111827", flex: 1 },
  checkboxWrapper: { width: 72, alignItems: "flex-end", justifyContent: "center" },
  icon: { width: 22, height: 22, borderRadius: 22 },
  actionsRow: {
    flexDirection: "row",
    marginTop: 12,
    justifyContent: "center",
    gap: 12,
  },
  primaryBtn: {
    width: 150,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: "#09c735ff",
    alignItems: "center",
    marginRight: 12,
  },
  primaryBtnDisabled: { backgroundColor: "#17ec41ff" },
  primaryBtnText: { color: "#fff", fontWeight: "700", fontSize: 16 },
  primaryBtnTextDisabled: { color: "#ffffffaa" },
  secondaryBtn: {
    width: 120,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: "#eef2ff",
    alignItems: "center",
  },
  secondaryBtnText: { color: "#111", fontWeight: "700" },

  resultCard: { marginTop: 8 },
  passwordBox: {
    marginTop: 12,
    padding: 14,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e6edf7",
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
  },
  passwordText: { fontSize: 20, fontWeight: "600", color: "#0f172a" },

  messageText: {
    marginTop: 8,
    textAlign: "center",
    fontSize: 14,
    color: "#10b981",
    fontWeight: "600",
  },
});
