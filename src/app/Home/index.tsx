import {
  View,
  Image,
  TouchableOpacity,
  Text,
  FlatList,
  Alert,
} from 'react-native';
import { useState, useEffect } from 'react';
import { styles } from './styles';
import { Button } from '@/components/Button';
import { Input } from '@/components/Input';
import { Filter } from '@/components/Filter';
import { FilterStatus } from '@/types/FilterStatus';
import { Item } from '@/components/Item';
import { itemsStorage, ItemStorage } from '@/storage/itemsStorage';

const FILTER_STATUS: FilterStatus[] = [FilterStatus.PENDING, FilterStatus.DONE];

export function Home() {
  const [filter, setFilter] = useState(FilterStatus.PENDING);
  const [description, setDescription] = useState('');
  const [items, setItems] = useState<ItemStorage[]>([]);

  async function addProduct() {
    if (!description.length)
      return Alert.alert('Adicionar', 'Obrigatorio preencher o nome');

    const newItem = {
      id: Math.random().toString(36).substring(2),
      description: description,
      status: FilterStatus.PENDING,
    };

    await itemsStorage.add(newItem);
    await itemsByStatus();
    setDescription('');
    Alert.alert('Adicionado', `Adicionado ${description}`);
    setFilter(FilterStatus.PENDING);
  }

  function updateStatusTab(value: FilterStatus) {
    setFilter(value);
  }

  async function updateItemStatus(id: string) {
    try {
      await itemsStorage.toggleStatus(id);
      await itemsByStatus();
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possivel atualizar o status');
    }
  }

  async function handleRemove(id: string) {
    try {
      await itemsStorage.remove(id);
      await itemsByStatus();
    } catch (error) {
      console.error(error);
      Alert.alert('Remover', 'Não foi possivel remover.');
    }
  }

  async function itemsByStatus() {
    try {
      const response = await itemsStorage.getByStatus(filter);
      setItems(response);
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possivel filtrar os itens.');
    }
  }

  function handleClear() {
    Alert.alert('Limpar', 'Deseja remover todos ?', [
      { text: 'Não', style: 'cancel' },
      { text: 'Sim', onPress: () => onClear() },
    ]);
  }

  async function onClear() {
    try {
      await itemsStorage.clear();
      setItems([]);
    } catch (error) {
      console.error(error);
      Alert.alert('Erro', 'Não foi possivel remover todos os itens.');
    }
  }

  useEffect(() => {
    itemsByStatus();
  }, [filter]);

  return (
    <View style={styles.container}>
      <Image source={require('@/assets/logo.png')} style={styles.logo} />

      <View style={styles.form}>
        <Input
          placeholder="O que você precisa comprar?"
          value={description}
          onChangeText={setDescription}
        />
        <Button title="Adicionar" onPress={addProduct} />
      </View>

      <View style={styles.content}>
        <View style={styles.header}>
          {FILTER_STATUS.map((status) => (
            <Filter
              key={status}
              status={status}
              isActive={status === filter}
              onPress={() => updateStatusTab(status)}
            />
          ))}

          <TouchableOpacity
            style={styles.clearButton}
            activeOpacity={0.8}
            onPress={handleClear}
          >
            <Text style={styles.clearText}>Limpar</Text>
          </TouchableOpacity>
        </View>
        {/* <ScrollView>
          {ITEMS.map((value) => (
            <Item
              key={value}
              data={{
                status: FilterStatus.DONE,
                description: value,
              }}
              onRemove={() => console.log('remover')}
              onStatus={() => console.log('muda status')}
            />
          ))}
        </ScrollView> */}

        <FlatList
          data={items}
          // data={[]}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <Item
              data={item}
              onRemove={() => handleRemove(item.id)}
              onStatus={() => updateItemStatus(item.id)}
            />
          )}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={() => (
            <Text style={styles.empty}>Nenhum item aqui.</Text>
          )}
        />
      </View>
    </View>
  );
}
