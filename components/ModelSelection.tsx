import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MODEL_CONFIGS, type ModelProfile, type ModelConfig } from '../cactus';

interface ModelSelectionProps {
  selectedModel: ModelProfile | null;
  onSelectModel: (model: ModelProfile) => void;
  disabled?: boolean;
}

export function ModelSelection({ selectedModel, onSelectModel, disabled = false }: ModelSelectionProps) {
  const renderModelCard = (config: ModelConfig) => {
    const isSelected = selectedModel === config.id;
    
    return (
      <TouchableOpacity
        key={config.id}
        style={[
          styles.modelCard,
          isSelected && styles.selectedCard,
          disabled && styles.disabledCard
        ]}
        onPress={() => !disabled && onSelectModel(config.id)}
        disabled={disabled}
      >
        <View style={styles.cardHeader}>
          <Ionicons 
            name={config.id === 'heavy' ? 'rocket' : 'flash'} 
            size={32} 
            color={isSelected ? '#10B981' : '#6B7280'} 
          />
          {isSelected && (
            <View style={styles.checkmark}>
              <Ionicons name="checkmark-circle" size={24} color="#10B981" />
            </View>
          )}
        </View>
        
        <Text style={[styles.modelName, isSelected && styles.selectedText]}>
          {config.name}
        </Text>
        
        <Text style={styles.modelDescription}>
          {config.description}
        </Text>
        
        <View style={styles.sizeContainer}>
          <Ionicons name="download-outline" size={16} color="#6B7280" />
          <Text style={styles.sizeText}>{config.sizeInfo}</Text>
        </View>
      </TouchableOpacity>
    );
  };
  
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Choose AI Model</Text>
      <Text style={styles.subtitle}>
        Select based on your device storage and performance needs
      </Text>
      
      <View style={styles.cardsContainer}>
        {Object.values(MODEL_CONFIGS).map(renderModelCard)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  title: {
    fontSize: 22,
    fontWeight: '600',
    color: '#111827',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 16,
    paddingHorizontal: 20,
  },
  cardsContainer: {
    paddingHorizontal: 20,
    gap: 12,
  },
  modelCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 2,
    borderColor: '#E5E7EB',
    marginBottom: 12,
  },
  selectedCard: {
    borderColor: '#10B981',
    backgroundColor: '#F0FDF4',
  },
  disabledCard: {
    opacity: 0.5,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  checkmark: {
    position: 'absolute',
    right: 0,
    top: 0,
  },
  modelName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  selectedText: {
    color: '#10B981',
  },
  modelDescription: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 12,
    lineHeight: 20,
  },
  sizeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F3F4F6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
  },
  sizeText: {
    fontSize: 14,
    color: '#374151',
    fontWeight: '500',
  },
});