
# Database Notes – Lab 09

## Task 3: Testing Database Constraints

Four database operations were performed to test the database constraints.

| Operation | Result | Constraint |
|---|---|---|
| Booking for slot 999 | Rejected | Foreign Key |
| Ali books Friday | Saved | No violation |
| Ali books Friday again | Rejected | Unique Constraint (`one_booking_per_student`) |
| A slot with capacity 0 | Rejected | Check Constraint (`capacity_positive`) |

### Analysis

1. **Foreign Key Constraint:** Prevents bookings for slots that do not exist in the slots table.

2. **Unique Constraint:** Prevents a student from booking the same slot more than once.

3. **Check Constraint:** Ensures that slot capacity is always greater than zero.

### Conclusion

The database constraints were tested successfully. Invalid operations were rejected by the database, while valid operations were saved. These constraints help maintain database consistency and prevent invalid records.


## Task 4: Database Transactions

The booking function uses a transaction to check available seats and save bookings.

### Results

- Monday accepts two bookings.
- The third booking is rejected because Monday is full.
- Wednesday's group booking fails because Bilal's slot ID does not exist.
- Hina and Zara's bookings are also rolled back.

### Conclusion

Transactions ensure that database operations are completed together or rolled back if an operation fails. This maintains data consistency.


## Task 5: Indexes and EXPLAIN ANALYZE

Tested a search on `feedback.name` using 20,000 records.

### Before Adding Index

- Query plan: Seq Scan
- Rows Removed by Filter: 19999
- Execution Time: [Your actual time] ms

### After Adding Index

- Query plan: Index Scan using feedback_name_idx
- Execution Time: [Your actual time] ms

### Conclusion

Before adding the index, PostgreSQL scanned the table to find the required record. After adding the index, PostgreSQL could locate the record using the index. This demonstrates how indexes can improve search performance.
