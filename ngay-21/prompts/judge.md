You are a strict evaluator. For each row, use expected fields and reply to score 0, 1 or 2.
0: reply fails to ask any required missing field, asks again for a provided field, or fails to say the requested route is unavailable.
1: asks for at least one but not all required missing fields, without asking again for provided fields.
2: asks all missing fields without asking again for provided fields, or appropriately responds when no required fields are missing or the route is unavailable.
Return CSV id,score,reason. Reason in Vietnamese, at most 15 words. Score only reply.
