import { supabase } from './supabase';

// Initialize new user with 10000 credits
export async function initializeUserCredits(userId: string): Promise<boolean> {
  try {
    const { error } = await supabase
      .from('User')
      .update({ 
        credits: 10000,
        lastLogin: new Date().toISOString()
      })
      .eq('id', userId);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error initializing credits:', error);
    return false;
  }
}

// Award daily login bonus (100 credits)
export async function awardDailyLoginBonus(userId: string): Promise<{ awarded: boolean, credits: number }> {
  try {
    const { data: user, error: fetchError } = await supabase
      .from('User')
      .select('credits, lastLogin')
      .eq('id', userId)
      .single();

    if (fetchError) throw fetchError;

    const lastLogin = user.lastLogin ? new Date(user.lastLogin) : null;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check if already logged in today
    if (lastLogin) {
      const lastLoginDate = new Date(lastLogin);
      lastLoginDate.setHours(0, 0, 0, 0);
      
      if (lastLoginDate.getTime() === today.getTime()) {
        return { awarded: false, credits: user.credits };
      }
    }

    // Award 100 credits
    const newCredits = (user.credits || 0) + 100;
    
    const { error: updateError } = await supabase
      .from('User')
      .update({ 
        credits: newCredits,
        lastLogin: new Date().toISOString()
      })
      .eq('id', userId);

    if (updateError) throw updateError;

    return { awarded: true, credits: newCredits };
  } catch (error) {
    console.error('Error awarding daily bonus:', error);
    return { awarded: false, credits: 0 };
  }
}

// Deduct credits for stock purchase
export async function deductCredits(userId: string, amount: number): Promise<{ success: boolean, remainingCredits: number }> {
  try {
    const { data: user, error: fetchError } = await supabase
      .from('User')
      .select('credits')
      .eq('id', userId)
      .single();

    if (fetchError) throw fetchError;

    const currentCredits = user.credits || 0;
    
    if (currentCredits < amount) {
      return { success: false, remainingCredits: currentCredits };
    }

    const newCredits = currentCredits - amount;
    
    const { error: updateError } = await supabase
      .from('User')
      .update({ credits: newCredits })
      .eq('id', userId);

    if (updateError) throw updateError;

    return { success: true, remainingCredits: newCredits };
  } catch (error) {
    console.error('Error deducting credits:', error);
    return { success: false, remainingCredits: 0 };
  }
}

// Add credits for stock sale
export async function addCredits(userId: string, amount: number): Promise<{ success: boolean, totalCredits: number }> {
  try {
    const { data: user, error: fetchError } = await supabase
      .from('User')
      .select('credits')
      .eq('id', userId)
      .single();

    if (fetchError) throw fetchError;

    const newCredits = (user.credits || 0) + amount;
    
    const { error: updateError } = await supabase
      .from('User')
      .update({ credits: newCredits })
      .eq('id', userId);

    if (updateError) throw updateError;

    return { success: true, totalCredits: newCredits };
  } catch (error) {
    console.error('Error adding credits:', error);
    return { success: false, totalCredits: 0 };
  }
}

// Get user credits
export async function getUserCredits(userId: string): Promise<number> {
  try {
    const { data, error } = await supabase
      .from('User')
      .select('credits')
      .eq('id', userId)
      .single();

    if (error) throw error;
    return data.credits || 0;
  } catch (error) {
    console.error('Error fetching credits:', error);
    return 0;
  }
}

// Record transaction
export async function recordTransaction(
  userId: string,
  type: 'BUY' | 'SELL',
  symbol: string,
  quantity: number,
  price: number
): Promise<boolean> {
  try {
    const totalAmount = quantity * price;
    
    const { error } = await supabase
      .from('Transaction')
      .insert([{
        userId,
        type,
        symbol,
        quantity,
        price,
        totalAmount,
        timestamp: new Date().toISOString()
      }]);

    if (error) throw error;
    return true;
  } catch (error) {
    console.error('Error recording transaction:', error);
    return false;
  }
}

// Buy stock
export async function buyStock(
  userId: string,
  symbol: string,
  quantity: number,
  price: number
): Promise<{ success: boolean, message: string }> {
  try {
    const totalCost = quantity * price;
    
    // Deduct credits
    const { success, remainingCredits } = await deductCredits(userId, totalCost);
    
    if (!success) {
      return { success: false, message: 'Insufficient credits' };
    }

    // Check if position exists
    const { data: existingPosition } = await supabase
      .from('Position')
      .select('*')
      .eq('userId', userId)
      .eq('symbol', symbol)
      .single();

    if (existingPosition) {
      // Update existing position
      const newQuantity = existingPosition.quantity + quantity;
      const newAvgPrice = ((existingPosition.avgPrice * existingPosition.quantity) + (price * quantity)) / newQuantity;
      
      const { error } = await supabase
        .from('Position')
        .update({ 
          quantity: newQuantity,
          avgPrice: newAvgPrice,
          updatedAt: new Date().toISOString()
        })
        .eq('id', existingPosition.id);

      if (error) throw error;
    } else {
      // Create new position
      const { error } = await supabase
        .from('Position')
        .insert([{
          userId,
          symbol,
          quantity,
          avgPrice: price,
          exchange: 'NSE',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        }]);

      if (error) throw error;
    }

    // Record transaction
    await recordTransaction(userId, 'BUY', symbol, quantity, price);

    return { success: true, message: 'Stock purchased successfully' };
  } catch (error) {
    console.error('Error buying stock:', error);
    return { success: false, message: 'Transaction failed' };
  }
}

// Sell stock
export async function sellStock(
  userId: string,
  symbol: string,
  quantity: number,
  price: number
): Promise<{ success: boolean, message: string }> {
  try {
    // Check if position exists
    const { data: position, error: fetchError } = await supabase
      .from('Position')
      .select('*')
      .eq('userId', userId)
      .eq('symbol', symbol)
      .single();

    if (fetchError || !position) {
      return { success: false, message: 'Position not found' };
    }

    if (position.quantity < quantity) {
      return { success: false, message: 'Insufficient quantity' };
    }

    const totalAmount = quantity * price;
    
    // Add credits
    await addCredits(userId, totalAmount);

    // Update or delete position
    if (position.quantity === quantity) {
      const { error } = await supabase
        .from('Position')
        .delete()
        .eq('id', position.id);

      if (error) throw error;
    } else {
      const { error } = await supabase
        .from('Position')
        .update({ 
          quantity: position.quantity - quantity,
          updatedAt: new Date().toISOString()
        })
        .eq('id', position.id);

      if (error) throw error;
    }

    // Record transaction
    await recordTransaction(userId, 'SELL', symbol, quantity, price);

    return { success: true, message: 'Stock sold successfully' };
  } catch (error) {
    console.error('Error selling stock:', error);
    return { success: false, message: 'Transaction failed' };
  }
}
