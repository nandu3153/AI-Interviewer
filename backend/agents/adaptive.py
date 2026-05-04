def adapt_difficulty(current_difficulty: int, last_score: int) -> int:
    """
    Adaptive Agent: Decides next question difficulty based on performance history.
    1 = Easiest, 10 = Hardest.
    """
    new_difficulty = current_difficulty
    
    if last_score >= 8:
        new_difficulty += 1
    elif last_score <= 4:
        new_difficulty -= 1
        
    # Clamp 1-10
    final_difficulty = max(1, min(10, new_difficulty))
    
    # Simple rule-based logic is safer and faster than LLM for this specific task
    return final_difficulty
