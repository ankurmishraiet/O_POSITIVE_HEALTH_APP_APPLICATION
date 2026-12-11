import React, { useRef, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  FlatList,
  Pressable,
  ScrollView,
  Image,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

// Adjust this path to where you saved medicalLoanService.js
import { submitMedicalLoanApplication } from "../../service/medicalLoan";

const COLORS = {
  navy: "#123D83",
  blue: "#087BC1",
  green: "#A5C83C",
  orange: "#F58220",
  dark: "#17213B",
  text: "#153B59",
  border: "#D5E0EC",
  placeholder: "#929EAB",
  background: "#F7FAFE",
  white: "#FFFFFF",
};

// Loan rules (keep in sync with the backend model)
const MIN_MONTHLY_INCOME = 15000;
const MIN_AGE = 18;
const MAX_AGE = 65; // TODO: confirm the maximum age

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOBILE_REGEX = /^[6-9]\d{9}$/;
const AADHAAR_REGEX = /^[2-9]\d{11}$/;

const cities = [
  "Delhi",
  "Noida",
  "Gurugram",
  "Mohali",
  "Chandigarh",
  "Zirakpur",
  "Punjab",
  "Other",
];

const treatments = [
  "Cataract Surgery",
  "Coronary Angiography",
  "Liver Transplant",
  "Knee Replacement",
  "Piles Laser Treatment",
  "Liposuction",
  "Other",
];

const jobProfiles = [
  "Salaried",
  "Self-employed",
  "Business owner",
  "Professional (Doctor, CA, Lawyer, etc.)",
  "Other",
];

/* ---------- Helpers ---------- */

// "12051995" -> "12/05/1995" while typing
const formatDob = (raw) => {
  const d = raw.replace(/\D/g, "").slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
};

// "DD/MM/YYYY" -> Date (or null if not a real date)
const parseDob = (value) => {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
  if (!m) return null;
  const day = Number(m[1]);
  const month = Number(m[2]);
  const year = Number(m[3]);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
};

const calculateAge = (dob) => {
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const m = today.getMonth() - dob.getMonth();
  if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
  return age;
};

/* ---------- Reusable Dropdown ---------- */
const Dropdown = ({
  label,
  placeholder,
  value,
  options,
  onSelect,
  required = false,
}) => {
  const [visible, setVisible] = useState(false);

  return (
    <View className="mb-5">
      <Text
        className="text-[14px] font-bold mb-2"
        style={{ color: COLORS.text }}
      >
        {label}
        {required && <Text style={{ color: COLORS.orange }}> *</Text>}
      </Text>

      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => setVisible(true)}
        className="h-[54px] rounded-2xl px-4 flex-row items-center justify-between bg-white"
        style={{
          borderWidth: 1,
          borderColor: value ? COLORS.blue : COLORS.border,
          shadowColor: COLORS.navy,
          shadowOpacity: 0.04,
          shadowRadius: 5,
          shadowOffset: { width: 0, height: 2 },
          elevation: 1,
        }}
      >
        <Text
          className="text-[14px] font-medium flex-1 mr-2"
          numberOfLines={1}
          style={{
            color: value ? COLORS.dark : COLORS.placeholder,
          }}
        >
          {value || placeholder}
        </Text>

        <Ionicons name="chevron-down" size={21} color={COLORS.navy} />
      </TouchableOpacity>

      <Modal
        visible={visible}
        transparent
        animationType="slide"
        onRequestClose={() => setVisible(false)}
      >
        <Pressable
          className="flex-1 justify-end"
          style={{ backgroundColor: "rgba(12,35,75,0.45)" }}
          onPress={() => setVisible(false)}
        >
          <Pressable
            className="bg-white rounded-t-[28px] px-5 pt-5 pb-8"
            style={{ maxHeight: "75%" }}
            onPress={(event) => event.stopPropagation()}
          >
            <View className="items-center mb-4">
              <View className="w-12 h-1 rounded-full bg-gray-300" />
            </View>

            <View className="flex-row justify-between items-center mb-4">
              <Text
                className="text-[19px] font-extrabold"
                style={{ color: COLORS.navy }}
              >
                {label}
              </Text>

              <TouchableOpacity onPress={() => setVisible(false)}>
                <Ionicons name="close-circle" size={26} color="#8A98A8" />
              </TouchableOpacity>
            </View>

            <FlatList
              data={options}
              keyExtractor={(item) => item}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }) => {
                const selected = value === item;

                return (
                  <TouchableOpacity
                    onPress={() => {
                      onSelect(item);
                      setVisible(false);
                    }}
                    className="flex-row items-center justify-between p-4 rounded-xl mb-2"
                    style={{
                      backgroundColor: selected ? "#EAF4FF" : "#F8FAFC",
                      borderWidth: selected ? 1 : 0,
                      borderColor: COLORS.blue,
                    }}
                  >
                    <Text
                      className="text-[14px] font-semibold flex-1 mr-2"
                      style={{
                        color: selected ? COLORS.navy : COLORS.dark,
                      }}
                    >
                      {item}
                    </Text>

                    <Ionicons
                      name={selected ? "radio-button-on" : "radio-button-off"}
                      size={21}
                      color={selected ? COLORS.blue : "#B5C0CC"}
                    />
                  </TouchableOpacity>
                );
              }}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
};

/* ---------- Reusable Input ---------- */
const FormInput = ({
  label,
  placeholder,
  value,
  onChangeText,
  keyboardType = "default",
  required = false,
  hint,
  maxLength,
  autoCapitalize,
}) => {
  return (
    <View className="mb-5">
      <Text
        className="text-[14px] font-bold mb-2"
        style={{ color: COLORS.text }}
      >
        {label}
        {required && <Text style={{ color: COLORS.orange }}> *</Text>}
      </Text>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={COLORS.placeholder}
        keyboardType={keyboardType}
        maxLength={maxLength}
        autoCapitalize={autoCapitalize}
        className="h-[54px] rounded-2xl px-4 text-[14px] font-medium bg-white"
        style={{
          borderWidth: 1,
          borderColor: COLORS.border,
          color: COLORS.dark,
          shadowColor: COLORS.navy,
          shadowOpacity: 0.04,
          shadowRadius: 5,
          shadowOffset: { width: 0, height: 2 },
          elevation: 1,
        }}
      />

      {!!hint && (
        <Text className="text-[11px] mt-1.5" style={{ color: "#738194" }}>
          {hint}
        </Text>
      )}
    </View>
  );
};

/* ---------- Reusable Checkbox ---------- */
const CheckRow = ({ checked, onToggle, text }) => (
  <TouchableOpacity
    activeOpacity={0.8}
    onPress={onToggle}
    className="flex-row items-start mb-3"
  >
    <Ionicons
      name={checked ? "checkbox" : "square-outline"}
      size={24}
      color={checked ? COLORS.blue : "#B5C0CC"}
    />
    <Text
      className="text-[13px] font-medium ml-2 flex-1 leading-5"
      style={{ color: COLORS.dark }}
    >
      {text}
    </Text>
  </TouchableOpacity>
);

/* ---------- Main Form ---------- */
const MedicalLoanEligibilityForm = ({ onSubmit }) => {
  const scrollRef = useRef(null);

  const [patientName, setPatientName] = useState("");
  const [dob, setDob] = useState("");
  const [email, setEmail] = useState("");
  const [mobile, setMobile] = useState("");
  const [aadhaar, setAadhaar] = useState("");
  const [linkedMobile, setLinkedMobile] = useState(false);
  const [linkedEmail, setLinkedEmail] = useState(false);
  const [city, setCity] = useState("");
  const [jobProfile, setJobProfile] = useState("");
  const [employerName, setEmployerName] = useState("");
  const [income, setIncome] = useState("");
  const [treatment, setTreatment] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const showError = (message) => {
    setError(message);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);
  };

  // Returns an error message, or "" when everything is valid
  const validate = () => {
    if (!patientName.trim()) return "Please enter patient name.";

    const dobDate = parseDob(dob);
    if (!dobDate || dobDate > new Date()) {
      return "Please enter a valid date of birth (DD/MM/YYYY).";
    }
    const age = calculateAge(dobDate);
    if (age < MIN_AGE || age > MAX_AGE) {
      return `Applicant age must be between ${MIN_AGE} and ${MAX_AGE} years.`;
    }

    if (!EMAIL_REGEX.test(email.trim())) {
      return "Please enter a valid email address.";
    }
    if (!MOBILE_REGEX.test(mobile)) {
      return "Please enter a valid 10-digit mobile number.";
    }
    if (!AADHAAR_REGEX.test(aadhaar)) {
      return "Please enter a valid 12-digit Aadhaar number.";
    }
    if (!linkedMobile || !linkedEmail) {
      return "Your mobile number and email must be linked with your Aadhaar card.";
    }

    if (!city) return "Please select a city.";
    if (!jobProfile) return "Please select your job profile.";

    const incomeNumber = Number(income);
    if (!income.trim() || incomeNumber <= 0) {
      return "Please enter a valid monthly income.";
    }
    if (incomeNumber < MIN_MONTHLY_INCOME) {
      return `Minimum monthly income required is ₹${MIN_MONTHLY_INCOME.toLocaleString(
        "en-IN"
      )}.`;
    }

    if (!treatment) return "Please select treatment or condition.";

    return "";
  };

  const clearSuccess = () => setSuccess(false);

  const handleSubmit = async () => {
    if (loading) return;

    const message = validate();
    if (message) {
      showError(message);
      return;
    }

    setError("");
    setSuccess(false);
    setLoading(true);

    try {
      const d = parseDob(dob);
      const dobIso = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(
        2,
        "0"
      )}-${String(d.getDate()).padStart(2, "0")}`;

      // Sends data to backend -> saved in DB -> visible in admin dashboard
      const result = await submitMedicalLoanApplication({
        patientName: patientName.trim(),
        city,
        monthlyIncome: Number(income),
        treatment,
        downPayment: 0,
        dateOfBirth: dobIso,
        email: email.trim().toLowerCase(),
        mobile,
        aadhaarNumber: aadhaar,
        aadhaarLinkedMobile: linkedMobile,
        aadhaarLinkedEmail: linkedEmail,
        jobProfile,
        employerName: employerName.trim(),
      });

      setSuccess(true);
      setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);

      // Reset form
      setPatientName("");
      setDob("");
      setEmail("");
      setMobile("");
      setAadhaar("");
      setLinkedMobile(false);
      setLinkedEmail(false);
      setCity("");
      setJobProfile("");
      setEmployerName("");
      setIncome("");
      setTreatment("");

      onSubmit?.(result);
    } catch (err) {
      showError(
        err.response?.data?.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      className="flex-1 bg-white"
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: 125,
        }}
      >
        {/* Logo */}
        <View className="items-center mt-2 mb-5">
          <Image
            source={require("../../../assets/images/logo_o_positive.png")}
            style={{ width: 200, height: 84 }}
            resizeMode="contain"
          />
        </View>

        {/* Heading */}
        <View className="mb-6">
          <Text
            className="text-[25px] font-extrabold leading-[32px]"
            style={{ color: COLORS.dark }}
          >
            Medical Loan Eligibility{"\n"}Checker
          </Text>

          <View
            className="w-14 h-1 rounded-full mt-3"
            style={{ backgroundColor: COLORS.orange }}
          />

          <Text
            className="text-[13px] mt-3 leading-5"
            style={{ color: "#738194" }}
          >
            Fill in your details to check your medical loan eligibility.
          </Text>
        </View>

        {/* Loan terms */}
        <View className="flex-row items-center bg-[#F1F8E6] p-3 rounded-xl mb-5">
          <Ionicons name="cash-outline" size={22} color="#5B7A12" />
          <Text
            className="text-[12px] font-semibold ml-2 flex-1"
            style={{ color: "#4A6410" }}
          >
            Zero down payment. Minimum monthly income ₹
            {MIN_MONTHLY_INCOME.toLocaleString("en-IN")}. Age {MIN_AGE} to{" "}
            {MAX_AGE} years.
          </Text>
        </View>

        {/* Form Fields */}
        <View className="bg-white rounded-[22px] p-1">
          <FormInput
            label="Patient Name"
            required
            placeholder="Enter your name"
            value={patientName}
            onChangeText={(v) => {
              setPatientName(v);
              clearSuccess();
            }}
          />

          <FormInput
            label="Date of Birth"
            required
            placeholder="DD/MM/YYYY"
            value={dob}
            keyboardType="number-pad"
            maxLength={10}
            hint={`Age must be between ${MIN_AGE} and ${MAX_AGE} years`}
            onChangeText={(v) => {
              setDob(formatDob(v));
              clearSuccess();
            }}
          />

          <FormInput
            label="Email"
            required
            placeholder="name@example.com"
            value={email}
            keyboardType="email-address"
            autoCapitalize="none"
            onChangeText={(v) => {
              setEmail(v);
              clearSuccess();
            }}
          />

          <FormInput
            label="Mobile Number"
            required
            placeholder="10-digit mobile number"
            value={mobile}
            keyboardType="number-pad"
            maxLength={10}
            onChangeText={(v) => {
              setMobile(v.replace(/[^0-9]/g, ""));
              clearSuccess();
            }}
          />

          <FormInput
            label="Aadhaar Number"
            required
            placeholder="12-digit Aadhaar number"
            value={aadhaar}
            keyboardType="number-pad"
            maxLength={12}
            onChangeText={(v) => {
              setAadhaar(v.replace(/[^0-9]/g, ""));
              clearSuccess();
            }}
          />

          <View className="mb-2">
            <CheckRow
              checked={linkedMobile}
              onToggle={() => {
                setLinkedMobile((p) => !p);
                clearSuccess();
              }}
              text="My mobile number is linked with my Aadhaar card"
            />
            <CheckRow
              checked={linkedEmail}
              onToggle={() => {
                setLinkedEmail((p) => !p);
                clearSuccess();
              }}
              text="My email is linked with my Aadhaar card"
            />
          </View>

          <View className="mt-3">
            <Dropdown
              label="Select City"
              required
              placeholder="Select city"
              value={city}
              options={cities}
              onSelect={(v) => {
                setCity(v);
                clearSuccess();
              }}
            />
          </View>

          <Dropdown
            label="Job Profile"
            required
            placeholder="Select your job profile"
            value={jobProfile}
            options={jobProfiles}
            onSelect={(v) => {
              setJobProfile(v);
              clearSuccess();
            }}
          />

          <FormInput
            label="Company / Business Name"
            placeholder="Optional"
            value={employerName}
            onChangeText={(v) => {
              setEmployerName(v);
              clearSuccess();
            }}
          />

          <FormInput
            label="Net Monthly Income"
            required
            placeholder="Enter your monthly income"
            value={income}
            keyboardType="numeric"
            hint={`Minimum ₹${MIN_MONTHLY_INCOME.toLocaleString("en-IN")} per month`}
            onChangeText={(value) => {
              setIncome(value.replace(/[^0-9]/g, ""));
              clearSuccess();
            }}
          />

          <Dropdown
            label="Treatment or Condition"
            required
            placeholder="Select your treatment or condition"
            value={treatment}
            options={treatments}
            onSelect={(v) => {
              setTreatment(v);
              clearSuccess();
            }}
          />
        </View>

        {/* Success */}
        {success && (
          <View className="flex-row items-center bg-green-50 p-3 rounded-xl mb-4">
            <Ionicons name="checkmark-circle" size={18} color="#16A34A" />
            <Text className="text-green-700 text-[12px] ml-2 flex-1">
              Your request has been submitted. Our team will contact you
              shortly.
            </Text>
          </View>
        )}

        {/* Error */}
        {!!error && (
          <View className="flex-row items-center bg-red-50 p-3 rounded-xl mb-4">
            <Ionicons name="alert-circle" size={18} color="#DC2626" />
            <Text className="text-red-600 text-[12px] ml-2 flex-1">
              {error}
            </Text>
          </View>
        )}

        {/* Trust Note */}
        <View className="flex-row items-center bg-[#EAF4FF] p-3 rounded-xl mt-1">
          <Ionicons name="shield-checkmark" size={22} color={COLORS.blue} />
          <Text
            className="text-[12px] font-medium ml-2 flex-1"
            style={{ color: COLORS.navy }}
          >
            Your information is used to assess your medical loan enquiry.
          </Text>
        </View>
      </ScrollView>

      {/* Fixed Bottom CTA */}
      <View
        className="absolute bottom-0 left-0 right-0 bg-white px-5 pt-3 pb-5"
        style={{
          borderTopWidth: 1,
          borderTopColor: "#EDF1F6",
        }}
      >
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleSubmit}
          disabled={loading}
          className="h-[53px] rounded-full flex-row items-center justify-center"
          style={{
            backgroundColor: COLORS.blue,
            opacity: loading ? 0.7 : 1,
            elevation: 5,
            shadowColor: COLORS.navy,
            shadowOpacity: 0.22,
            shadowRadius: 8,
            shadowOffset: { width: 0, height: 4 },
          }}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Text className="text-white text-[16px] font-extrabold mr-2">
                Check Eligibility
              </Text>

              <Ionicons name="arrow-forward" size={19} color="white" />
            </>
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

export default MedicalLoanEligibilityForm;