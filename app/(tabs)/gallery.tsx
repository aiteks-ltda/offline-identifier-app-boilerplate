import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';

// 🚨 CUSTOMIZE: Update this interface to match your identify.tsx interface
// Add the same fields you defined in your main identification screen
interface PlantAnalysis {  // TODO: Rename to match your domain
  id: string;
  common_name: string;      // TODO: Update these fields
  scientific_name: string;  // to match your
  family: string;          // identification type
  description: string;
  care_level: string;
  water_needs: string;
  sunlight_needs: string;
  growth_rate: string;
  mature_size: string;
  native_region: string;
  toxicity: string;
  confidence: number;
  imageUri: string;
  timestamp: string;
}

export default function GalleryScreen() {
  const [analyses, setAnalyses] = useState<PlantAnalysis[]>([]);
  const [selectedAnalysis, setSelectedAnalysis] = useState<PlantAnalysis | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadAnalyses();
    }, [])
  );

  const loadAnalyses = async () => {
    try {
      // 🚨 CUSTOMIZE: Change storage key to match your domain
      // e.g., 'pet_analyses', 'vehicle_analyses', 'art_analyses'
      const stored = await AsyncStorage.getItem('plant_analyses');
      if (stored) {
        setAnalyses(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Error loading analyses:', error);
    }
  };

  const deleteAnalysis = async (id: string) => {
    Alert.alert(
      'Delete Analysis',
      // 🚨 CUSTOMIZE: Update confirmation message
      'Are you sure you want to delete this plant analysis?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            try {
              const filtered = analyses.filter(a => a.id !== id);
              await AsyncStorage.setItem('plant_analyses', JSON.stringify(filtered));
              setAnalyses(filtered);
              setSelectedAnalysis(null);
            } catch (error) {
              console.error('Error deleting analysis:', error);
            }
          },
        },
      ]
    );
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const renderItem = ({ item }: { item: PlantAnalysis }) => (
    <TouchableOpacity
      style={styles.gridItem}
      onPress={() => setSelectedAnalysis(item)}
    >
      <Image source={{ uri: item.imageUri }} style={styles.thumbnail} />
      <View style={styles.itemInfo}>
        <Text style={styles.itemName} numberOfLines={1}>{item.common_name}</Text>
        <Text style={styles.itemDate}>{formatDate(item.timestamp)}</Text>
      </View>
    </TouchableOpacity>
  );

  if (selectedAnalysis) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.detailHeader}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => setSelectedAnalysis(null)}
          >
            <Ionicons name="arrow-back" size={24} color="#111827" />
          </TouchableOpacity>
          <Text style={styles.detailTitle}>Plant Details</Text>
          <TouchableOpacity
            style={styles.deleteButton}
            onPress={() => deleteAnalysis(selectedAnalysis.id)}
          >
            <Ionicons name="trash-outline" size={24} color="#EF4444" />
          </TouchableOpacity>
        </View>

        <FlatList
          data={[selectedAnalysis]}
          renderItem={({ item }) => (
            <View style={styles.detailContent}>
              <Image source={{ uri: item.imageUri }} style={styles.detailImage} />
              
              <View style={styles.detailInfo}>
                <Text style={styles.commonName}>{item.common_name}</Text>
                <Text style={styles.scientificName}>{item.scientific_name}</Text>
                <Text style={styles.family}>Family: {item.family}</Text>
                
                <Text style={styles.description}>{item.description}</Text>

                <View style={styles.infoSection}>
                  <Text style={styles.sectionTitle}>Care Information</Text>
                  <InfoRow label="Care Level" value={item.care_level} />
                  <InfoRow label="Water Needs" value={item.water_needs} />
                  <InfoRow label="Sunlight" value={item.sunlight_needs} />
                  <InfoRow label="Growth Rate" value={item.growth_rate} />
                  <InfoRow label="Mature Size" value={item.mature_size} />
                </View>

                <View style={styles.infoSection}>
                  <Text style={styles.sectionTitle}>Additional Details</Text>
                  <InfoRow label="Native Region" value={item.native_region} />
                  <InfoRow label="Toxicity" value={item.toxicity} />
                  <InfoRow label="Confidence" value={`${(item.confidence * 100).toFixed(0)}%`} />
                  <InfoRow label="Identified" value={formatDate(item.timestamp)} />
                </View>
              </View>
            </View>
          )}
          keyExtractor={item => item.id}
          numColumns={1}
          key="details-list"
        />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Plants</Text>
        <Text style={styles.subtitle}>{analyses.length} identified plants</Text>
      </View>

      {analyses.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="images-outline" size={80} color="#D1D5DB" />
          <Text style={styles.emptyTitle}>No plants identified yet</Text>
          <Text style={styles.emptyText}>
            Start identifying plants and they'll appear here
          </Text>
        </View>
      ) : (
        <FlatList
          data={analyses}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          numColumns={2}
          contentContainerStyle={styles.grid}
          columnWrapperStyle={styles.row}
          key="gallery-list"
        />
      )}
    </SafeAreaView>
  );
}

const InfoRow = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.infoRow}>
    <Text style={styles.infoLabel}>{label}:</Text>
    <Text style={styles.infoValue}>{value}</Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  grid: {
    padding: 10,
  },
  row: {
    justifyContent: 'space-between',
  },
  gridItem: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  thumbnail: {
    width: '100%',
    height: 150,
  },
  itemInfo: {
    padding: 12,
  },
  itemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  itemDate: {
    fontSize: 12,
    color: '#6B7280',
    marginTop: 4,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#374151',
    marginTop: 16,
  },
  emptyText: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginTop: 8,
  },
  detailHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  backButton: {
    padding: 4,
  },
  detailTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  deleteButton: {
    padding: 4,
  },
  detailContent: {
    backgroundColor: '#fff',
  },
  detailImage: {
    width: '100%',
    height: 300,
  },
  detailInfo: {
    padding: 20,
  },
  commonName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#111827',
  },
  scientificName: {
    fontSize: 18,
    fontStyle: 'italic',
    color: '#6B7280',
    marginTop: 4,
  },
  family: {
    fontSize: 16,
    color: '#10B981',
    marginTop: 4,
    marginBottom: 16,
  },
  description: {
    fontSize: 15,
    lineHeight: 22,
    color: '#4B5563',
    marginBottom: 24,
  },
  infoSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#F3F4F6',
  },
  infoLabel: {
    fontSize: 14,
    color: '#6B7280',
  },
  infoValue: {
    fontSize: 14,
    color: '#111827',
    fontWeight: '500',
  },
});