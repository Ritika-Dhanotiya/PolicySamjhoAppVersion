import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, Linking, Modal } from "react-native";
import { Trash2, FileText } from "lucide-react-native";
import { Plus } from 'lucide-react-native';
import styles from "./LockerStyles";

export default function SavedScreen({ currentStep, savedPolicies, onDelete, setCurrentStep, onAddNew }) {
  const [confirmVisible, setConfirmVisible] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);

  const askDelete = (id) => {
    setPendingDeleteId(id);
    setConfirmVisible(true);
  };

  const confirmDelete = () => {
    const id = pendingDeleteId;
    setConfirmVisible(false);
    setPendingDeleteId(null);
    onDelete && id != null && onDelete(id);
  };
  return (
    <View style={{ flex: 1 }}>
      <ScrollView style={styles.scrollContainer}>
        <View style={styles.formContainer}>
        {/* Header: My Policy with Add button */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
  <Text style={styles.title}>My Policy</Text>
  <TouchableOpacity 
    onPress={onAddNew} 
    style={{ 
      backgroundColor: '#F5A526', 
      paddingVertical: 8, 
      paddingHorizontal: 14, 
      borderRadius: 8,
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6
    }}
  >
    <Plus size={18} color="#fff" strokeWidth={2.5} />
    <Text style={{ color: '#fff', fontWeight: '700' }}>Add</Text>
  </TouchableOpacity>
</View>
        {savedPolicies.length === 0 ? (
          <Text style={[styles.subtitle, { marginTop: 10 }]}>No policies saved yet.</Text>
        ) : (
          <View style={{ marginTop: 10 }}>
            {savedPolicies.map((policy) => (
              <View key={policy.id} style={{ backgroundColor: '#fff', borderRadius: 12, padding: 16, marginBottom: 14, borderWidth: 1, borderLeftWidth: 1, borderLeftColor: '#2CA2FB', borderColor: '#2CA2FB' }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ fontSize: 18, fontWeight: '700', color: '#1a1a1a', marginBottom: 6 }}>{policy.policyType}</Text>
                    <View style={{ backgroundColor: '#E3F2FD', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 12, alignSelf: 'flex-start' }}>
                      <Text style={{ fontSize: 12, color: '#1976D2', fontWeight: '600' }}>{policy.whosePolicy}</Text>
                    </View>
                  </View>
                  <TouchableOpacity onPress={() => askDelete(policy.id)}>
                    <Text style={{ fontSize: 20, padding: 4 }}><Trash2 size={24} color="#FF3B30" /></Text>
                  </TouchableOpacity>
                </View>
                <View style={{ marginBottom: 10 }}>
                  <Text style={{ fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 6 }}>Policy No: {policy.policyNumber}</Text>
                  <Text style={{ fontSize: 13, color: '#666' }}>Renewal Date: {policy.renewalDate}</Text>
                </View>
                {policy.document && (
                  <TouchableOpacity onPress={() => policy.document?.uri && Linking.openURL(policy.document.uri)} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 8, paddingHorizontal: 12, borderRadius: 8, marginTop: 8 }}>
                    <Text style={{ fontSize: 16, marginRight: 8 }}><FileText size={18} /></Text>
                    <Text style={{ fontSize: 13, color: '#2CA2FB', fontWeight: '600' }}>View Document</Text>
                  </TouchableOpacity>
                )}
              </View>
            ))}
          </View>
        )}
        <TouchableOpacity onPress={() => setCurrentStep('info')}>
          <Text style={styles.backText}>← Back to Info</Text>
        </TouchableOpacity>
        </View>
      </ScrollView>

    {/* Delete Confirmation Modal */}
    <Modal
      visible={confirmVisible}
      transparent
      animationType="fade"
      onRequestClose={() => setConfirmVisible(false)}
    >
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', alignItems: 'center' }}>
        <View style={{ width: '86%', backgroundColor: '#fff', borderRadius: 12, padding: 18 }}>
          <Text style={{ fontSize: 18, fontWeight: '700', color: '#F5A526', textAlign: 'center' }}>Confirm for Delete Document</Text>
          <Text style={{ fontSize: 14, color: '#394150', textAlign: 'center', marginTop: 12 }}>
            Are you sure you want to delete this Document?
          </Text>
          <View style={{ flexDirection: 'row', justifyContent: 'center', marginTop: 16 }}>
            <TouchableOpacity
              onPress={confirmDelete}
              style={{ backgroundColor: '#FF3B30', paddingVertical: 10, paddingHorizontal: 18, borderRadius: 10, marginRight: 12 }}
            >
              <Text style={{ color: '#fff', fontWeight: '700' }}>Delete</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => setConfirmVisible(false)}
              style={{ backgroundColor: '#E5E7EB', paddingVertical: 10, paddingHorizontal: 18, borderRadius: 10 }}
            >
              <Text style={{ color: '#111827', fontWeight: '700' }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  </View>
  );
}

