import { useLocalSearchParams } from 'expo-router';
import { Fuel } from '@/fuel';

export default function FuelTool() {
  return <Fuel startKm={useLocalSearchParams<{ km?: string }>().km} />;
}
