import { StyleSheet } from "react-native";
import { green, darkGreen } from "./Constants";

const styles = StyleSheet.create({
  container: { 
    flex: 1, 
    backgroundColor: "#fff" 
  },
  scrollContainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  infoContainer: {
    padding: 20,
    paddingTop: 40,
  },
  formContainer: {
    padding: 20,
    paddingTop: 40,
  },
  formCardBlue: {
    backgroundColor: '#000E29',
    padding: 25,
    borderRadius: 15,
  },
  formTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 25,
    textAlign: 'center',
  },
  authCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 14,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    marginTop: 8,
  },
  title: { 
    fontSize: 28,
    fontWeight: "700", 
    color: darkGreen,
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
    marginBottom: 30,
  },
  helperText: {
    fontSize: 12,
    color: '#7a7a7a',
    marginTop: 6,
  },
  benefitItem: {
    backgroundColor: 'white',
    padding: 20,
    marginBottom: 15,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  benefitTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: darkGreen,
    marginBottom: 8,
  },
  benefitText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
  },
  Lockerbtn:{
    


  },
  nextButton: {
    backgroundColor: green,
    padding: 15,
    borderRadius: 25,
    marginTop: 10,
    elevation: 3,
  },
  nextButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: 20,
    zIndex: 1,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#fff',
    marginBottom: 8,
  },
  input: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 14,
    fontSize: 14,
    color: '#333',
  },
  dateInput: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 14,
  },
  dateText: {
    fontSize: 14,
    color: '#333',
  },
  passwordWrapper: {
    position: 'relative',
  },
  passwordInput: {
    paddingRight: 40,
  },
  iconWrapper: {
    position: 'absolute',
    right: 10,
    top: '50%',
    transform: [{ translateY: -12 }],
    zIndex: 1,
  },
  dropdown: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  savedCard: {
    backgroundColor: 'white',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
  },
  savedTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: darkGreen,
    marginBottom: 6,
  },
  savedRow: {
    fontSize: 14,
    color: '#555',
    marginBottom: 4,
  },
  savedValue: {
    color: '#222',
    fontWeight: '600',
  },
  dropdownText: {
    fontSize: 14,
    color: '#333',
  },
  dropdownArrow: {
    fontSize: 12,
    color: '#666',
  },
  dropdownMenu: {
    backgroundColor: '#fff',
    borderRadius: 8,
    marginTop: 5,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    zIndex: 1000,
  },
  dropdownOption: {
    padding: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  dropdownOptionText: {
    fontSize: 14,
    color: '#333',
  },
  placeholder: { color: '#999' },
  otpButton: {
    backgroundColor: darkGreen,
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  otpButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  loginButton: {
    backgroundColor: green,
    padding: 15,
    borderRadius: 25,
    marginTop: 10,
    elevation: 3,
  },
  loginButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  uploadButton: {
    backgroundColor: '#fff',
    borderRadius: 8,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
  },
  uploadButtonText: {
    fontSize: 14,
    color: '#666',
    marginRight: 10,
    fontWeight: '500',
  },
  uploadFileText: {
    fontSize: 12,
    color: '#999',
    flex: 1,
  },
  submitButton: {
    backgroundColor: '#F5A526',
    borderRadius: 10,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 10,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  backText: {
    fontSize: 14,
    color: green,
    textAlign: 'center',
    marginTop: 15,
    fontWeight: '600',
  },
  messageContainer: {
    padding: 14,
    borderRadius: 10,
    marginBottom: 5,
  },
  successMessage: {
    borderLeftColor: '#4CAF50',
  },
  messageText: {
    fontSize: 14,
    color: 'red',
    lineHeight: 20,
    fontWeight: '500',
  },
  otpInfo: {
    fontSize: 13,
    color: '#555',
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 6,
  },
  resendHint: {
    fontSize: 12,
    color: '#7a7a7a',
    textAlign: 'center',
    marginBottom: 10,
  },
  stepContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  stepItem: {
    alignItems: 'center',
    flex: 1,
  },
  stepCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: '#FFE0B2',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF7EA',
  },
  stepCircleActive: {
    borderColor: green,
    backgroundColor: '#FFEFD6',
  },
  stepIndex: {
    fontSize: 12,
    color: '#192437',
    fontWeight: '600',
  },
  stepIndexActive: {
    color: darkGreen,
  },
  stepLabel: {
    marginTop: 6,
    fontSize: 12,
    color: '#8a8a8a',
    fontWeight: '500',
  },
  stepLabelActive: {
    color: darkGreen,
  },
  errorContainer: {
   
    paddingHorizontal: 12,
    paddingVertical: 2,
    marginTop: 6,
   
  },
  errorText: {
    color: '#D32F2F',
    fontSize: 12,
    fontWeight: '500',
    lineHeight: 16,
  },
});

export default styles;