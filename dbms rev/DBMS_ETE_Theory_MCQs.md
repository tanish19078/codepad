# DBMS ETE — Theory MCQs (short revision)

Source: `201 Pg DBMS End Term Practice Part 1.pdf` (201 pages).

Query-matching dumps are removed. This file keeps **theory, formulas, and trap MCQs**, plus a few query traps that are easy to get wrong.

Read **Section 0** first. Then do the MCQs. Answers sit under each question.

Theory MCQs kept: **143**. Query traps: **8**.


---

## 0. Formulas and traps (read this even if you skip MCQs)

### Keys and relations
- Super key: uniquely identifies a row. Candidate key: **minimal** super key. Primary key: chosen candidate key. Unique + NOT NULL.
- Foreign key: child value must exist in parent PK/unique, or be NULL.
- Cardinality = number of **rows**. Degree = number of **columns**.
- Schema = design. Instance = data now.
- Domain is atomic => 1NF cell holds one value.

### Relational algebra sizes
- `|R × S| = |R| * |S|`
- `|R ∪ S| ≤ |R| + |S|` (UNION drops duplicates)
- `|R − S| ≤ |R|`
- Natural join worst case: `|R ⨝ S| ≤ |R| * |S|`
- Projection in RA drops duplicates. SQL `SELECT` does not, unless `DISTINCT`.
- Basic RA: σ select, π project, ∪ union, − difference, × product, ρ rename. Join / intersect are derived.
- `R(A,B) ⨝ S(B,C)` => attributes `A, B, C`.
- `FROM R, S` = cartesian product. Natural join matches **same-named** columns.

### SQL NULL / aggregates
- `NULL = NULL` is UNKNOWN, not TRUE. Use `IS NULL` / `IS NOT NULL`.
- `TRUE AND UNKNOWN = UNKNOWN`. `FALSE AND UNKNOWN = FALSE`. `NOT UNKNOWN = UNKNOWN`.
- `COUNT(*)` counts rows. `COUNT(col)`, `SUM`, `AVG`, `MIN`, `MAX` ignore NULL.
- `AVG = SUM / COUNT(non-null)`, not `/ COUNT(*)`.
- `WHERE` filters rows **before** grouping. `HAVING` filters groups **after**.
- `UNION` drops duplicates. `UNION ALL` keeps them.
- `> SOME` / `> ANY` = greater than at least one. `> ALL` = greater than every value.
- `EXISTS` true if subquery returns at least one row. `NOT EXISTS` for “no matching row”.
- `_` in LIKE = exactly 1 char. `%` = 0 or more.

### Joins
- INNER: only matches.
- LEFT: all left rows + matches; unmatched right side NULL.
- RIGHT: all right rows.
- FULL: all rows from both. MySQL has no FULL JOIN; do `LEFT UNION RIGHT`.
- Unmatched rows kept only by outer joins.

### CHAR / copy / delete
- `CHAR(n)` padded. `VARCHAR(n)` variable.
- `DELETE FROM t` removes rows, keeps table. `DROP TABLE t` removes table. `TRUNCATE` removes all rows fast, resets AUTO_INCREMENT.
- Copy structure: `CREATE TABLE t2 LIKE t1`. Copy structure + data: `CREATE TABLE t2 AS SELECT * FROM t1`.

### Normalization
- 1NF: atomic values.
- 2NF: 1NF + no partial dependency of non-key on part of a composite key.
- 3NF: 2NF + no transitive dependency of non-key on non-key.
- BCNF: for every FD `X → Y`, X is a super key. BCNF is stricter than 3NF.
- 4NF: remove multivalued dependencies.
- If BCNF then also 3NF, 2NF, 1NF.
- Lossless join = can rebuild original table. Dependency preservation = FDs checkable without join.

### Transactions
- ACID: Atomicity, Consistency, Isolation, Durability.
- COMMIT makes permanent. ROLLBACK undoes until last COMMIT. After COMMIT, ROLLBACK does nothing for that work.
- Crash before COMMIT => rollback.

### Window / OLAP
- `RANK`: 1,2,2,4. `DENSE_RANK`: 1,2,2,3. `ROW_NUMBER`: 1,2,3,4.
- `PERCENT_RANK = (rank − 1) / (n − 1)`.
- Slice = fix one dimension. Dice = subcube. Roll-up = aggregate coarser. Drill-down = finer. Pivot = rotate.
- `ROLLUP` = hierarchical totals. `CUBE` = all combinations.

### Triggers
- INSERT: `NEW` only. UPDATE: `NEW` and `OLD`. DELETE: `OLD` only.

### ER
- Rectangle = entity. Double rectangle = weak entity. Diamond = relationship. Double diamond = identifying relationship.
- Ellipse = attribute. Dashed ellipse = derived. Double ellipse = multivalued. Underline = key.
- Double line = total participation.
- Specialization = top-down. Generalization = bottom-up. ISA triangle.
- Disjoint = one subclass only. Overlap = many subclasses. Default completeness = partial.

---

## 1. Relational model, keys, integrity

**Q1.** A relational database consists of a collection of

- **A.** Tables
- **B.** Fields
- **C.** Records
- **D.** Keys

**Ans: A**

**Q2.** The term _______ is used to refer to a row.

- **A.** Attribute
- **B.** Tuple
- **C.** Field
- **D.** Instance

**Ans: B**

**Q3.** The term attribute refers to a ___________ of a table.

- **A.** Record
- **B.** Column
- **C.** Tuple
- **D.** Key

**Ans: B**

**Q4.** For each attribute of a relation, there is a set of permitted values, called the ________ of that attribute.

- **A.** Domain
- **B.** Relation
- **C.** Set
- **D.** Schema

**Ans: A**

**Q5.** Database __________ which is the logical design of the database, and the database _______ which is a snapshot of the data in the database at a given instant in time.

- **A.** Instance, Schema
- **B.** Relation, Schema
- **C.** Relation, Domain
- **D.** Schema, Instance

**Ans: D**
  
*Schema = design. Instance = data at one moment.*

**Q6.** A domain is atomic if elements of the domain are considered to be ____________ units.

- **A.** Different
- **B.** Indivisbile
- **C.** Constant
- **D.** Divisible

**Ans: B**

**Q7.** The tuples of the relations can be of ________ order.

- **A.** Any
- **B.** Same
- **C.** Sorted
- **D.** Constant

**Ans: A**

**Q8.** Which one of the following is a set of one or more attributes taken collectively to uniquely identify a record?

- **A.** Candidate key
- **B.** Sub key
- **C.** Super key
- **D.** Foreign key

**Ans: C**
  
*Super key uniquely identifies. Candidate key = minimal super key.*

**Q9.** Consider attributes ID, CITY and NAME. Which one of this can be considered as a super key?

- **A.** NAME
- **B.** ID
- **C.** CITY
- **D.** CITY, ID

**Ans: B**
  
*If ID is unique, {ID} is a super key. {CITY, ID} is also a super key, but ID is the intended pick.*

**Q10.** The subset of a super key is a candidate key under what condition?

- **A.** No proper subset is a super key
- **B.** All subsets are super keys
- **C.** Subset is a super key
- **D.** Each subset is a super key

**Ans: A**
  
*Candidate key = super key with no smaller super key inside it.*

**Q11.** An attribute in a relation is a foreign key if the _______ key from one relation is used as an attribute in that relation.

- **A.** Candidate
- **B.** Primary
- **C.** Super
- **D.** Sub

**Ans: B**

**Q12.** The relation with the attribute which is the primary key is referenced in another relation. The relation which has the attribute as a primary key is called ______________

- **A.** Referential relation
- **B.** Referencing relation
- **C.** Referenced relation
- **D.** Referred relation

**Ans: C**
  
*Referenced = parent/PK side. Referencing = child/FK side.*

**Q13.** A _________ integrity constraint requires that the values appearing in specified attributes of any tuple in the referencing relation also appear in specified attributes of at least one tuple in the referenced relation.

- **A.** Referential
- **B.** Referencing
- **C.** Specific
- **D.** Primary

**Ans: A**

**Q14.** Which one of the following is a procedural language?

- **A.** Domain relational calculus
- **B.** Tuple relational calculus
- **C.** Relational algebra
- **D.** Query language

**Ans: C**

**Q15.** What is the cardinality of a relation?

- **A.** The number of tuples in a relation
- **B.** The number of attributes in a relation
- **C.** The number of unique values in an attribute
- **D.** The degree of the relation

**Ans: A**
  
*Cardinality = rows. Degree = columns.*

**Q16.** Which of the following statements about candidate keys is correct?

- **A.** A relation can have multiple candidate keys.
- **B.** A candidate key is always a primary key.
- **C.** A candidate key cannot contain composite attributes.
- **D.** Candidate keys are optional in a relational database.

**Ans: A**

**Q17.** In the context of relational databases, what is a surrogate key?

- **A.** A key derived from the attributes of a relation.
- **B.** A temporary key used for data migration.
- **C.** A synthetic key created for the sole purpose of uniquely identifying records.
- **D.** A primary key consisting of multiple attributes.

**Ans: C**

**Q18.** The number of attributes in relation is called as its

- **A.** Cardinality
- **B.** Degree
- **C.** Tuples
- **D.** Entity

**Ans: B**

**Q19.** The primary key must be

- **A.** Unique
- **B.** Not null
- **C.** Both Unique and Not null
- **D.** Either Unique or Not null

**Ans: C**

**Q20.** Which one of the following uniquely identifies the elements in the relation?

- **A.** Secondary Key
- **B.** Primary key
- **C.** Foreign key
- **D.** Composite key

**Ans: B**

**Q21.** Drop Table cannot be used to drop a table referenced by a _________ constraint .

- **A.** Local Key
- **B.** Primary Key
- **C.** Composite Key
- **D.** Foreign Key

**Ans: D**

**Q22.** A domain is ______ if elements of the domain are considered to be indivisible units.

- **A.** Atomic
- **B.** Subatomic
- **C.** Substructure
- **D.** Subset

**Ans: A**

**Q23.** The term for information that describes what type of data is available in a database is:

- **A.** Data dictionary
- **B.** data repository
- **C.** Index data
- **D.** Metadata

**Ans: D**

---

## 2. Relational algebra + formulas

**Q24.** The_____ operation allows the combining of two relations by merging pairs of tuples, one from each relation, into a single tuple.

- **A.** Select
- **B.** Join
- **C.** Union
- **D.** Intersection

**Ans: B**

**Q25.** The result which operation contains all pairs of tuples from the two relations, regardless of whether their attribute values match.

- **A.** Join
- **B.** Cartesian product
- **C.** Intersection
- **D.** Set difference

**Ans: B**

**Q26.** The _______operation performs a set union of two “similarly structured” tables

- **A.** Union
- **B.** Join
- **C.** Product
- **D.** Intersect

**Ans: A**

**Q27.** The _______ operator takes the results of two queries and returns only rows that appear in both result sets.

- **A.** Union
- **B.** Intersect
- **C.** Difference
- **D.** Projection

**Ans: B**

**Q28.** The _________ provides a set of operations that take one or more relations as input and return a relation as an output.

- **A.** Schematic representation
- **B.** Relational algebra
- **C.** Scheme diagram
- **D.** Relation flow

**Ans: B**

**Q29.** Consider two relations, R(A, B) and S(B, C). What is the result of the natural join R ⨝ S?

- **A.** R
- **B.** S
- **C.** R ⨝ S = R × S
- **D.** The set of all combinations of tuples from R and S where B matches

**Ans: D**

**Q30.** In the context of relational algebra, what does the operator σ (sigma) represent?

- **A.** Union
- **B.** Projection
- **C.** Selection
- **D.** Join

**Ans: C**

**Q31.** The union operation is represented by

- **A.** ∩
- **B.** U
- **C.** –
- **D.** *

**Ans: B**

**Q32.** The union operation automatically __________ unlike the select clause.

- **A.** Adds tuples
- **B.** Eliminates unique tuples
- **C.** Adds common tuples
- **D.** Eliminates duplicate SELECT 'Hello' || ' ' || 'World' AS Greeting; OUTPUT:- Greeting --------- Hello World

**Ans: D**
  
*UNION drops duplicates. UNION ALL keeps them.*

**Q33.** If we want to retain all duplicates, we must write ________ in place of union.

- **A.** Union all
- **B.** Union some
- **C.** Intersect all
- **D.** Intersect some

**Ans: A**
  
*UNION ALL keeps duplicates.*

**Q34.** The operation which is not considered a basic operation of relational algebra is

- **A.** Join
- **B.** Selection
- **C.** Union
- **D.** Cross product

**Ans: A**
  
*Basic RA ops: select, project, union, difference, cartesian product, rename. Join is derived.*

**Q35.** In SQL the statement select * from R, S is equivalent to

- **A.** Select * from R natural join S
- **B.** Select * from R cross join S
- **C.** Select * from R union join S
- **D.** Select * from R inner join S

**Ans: B**
  
*FROM R, S is a cartesian/cross product, not a natural join.*

**Q36.** Relational Algebra is a __________ query language that takes two relations as input and produces another relation as an output of the query.

- **A.** Relational
- **B.** Structural
- **C.** Procedural
- **D.** Fundamental

**Ans: C**

**Q37.** Which of the following is a fundamental operation in relational algebra?

- **A.** Set intersection
- **B.** Natural join
- **C.** Assignment
- **D.** None of the mentioned

**Ans: D**
  
*Intersection, natural join, assignment are not fundamental.*

**Q38.** Which of the following is used to denote the selection operation in relational algebra?

- **A.** Pi (Greek)
- **B.** Sigma (Greek)
- **C.** Lambda (Greek)
- **D.** Omega (Greek)

**Ans: B**

**Q39.** The ___________ operation, denoted by −, allows us to find tuples that are in one relation but are not in another.

- **A.** Union
- **B.** Set-difference
- **C.** Difference
- **D.** Intersection

**Ans: B**

**Q40.** Consider two relations R and S. If R has n tuples and S has m tuples, what is the maximum number of tuples in the result of the natural join (R ⨝ S)?

- **A.** n + m
- **B.** n * m
- **C.** min(n, m)
- **D.** max(n, m)

**Ans: B**
  
*Worst-case natural join size is n*m, same as cartesian product.*

**Q41.** In Relational Algebra, the Cartesian product of two relations with 'm' and 'n' tuples will result in:

- **A.** m + n tuples
- **B.** m * n tuples
- **C.** m - n tuples
- **D.** m / n tuples

**Ans: B**
  
*Cartesian product size = m * n.*

**Q42.** In Relational Algebra, what is the result of the following expression: π(A, B) (R) where R is a relation with attributes A, B, and C?

- **A.** A and B from relation R
- **B.** A from relation R
- **C.** B from relation R
- **D.** A, B, and C from relation R

**Ans: A**

**Q43.** Which of the following operations is used to eliminate duplicates from a relation?

- **A.** Projection
- **B.** Selection
- **C.** Union
- **D.** Difference

**Ans: A**
  
*RA projection removes duplicates. SQL SELECT does not, unless DISTINCT.*

**Q44.** Given two relations R(A, B) and S(B, C), what is the result of the natural join (R ⨝ S)?

- **A.** A, B, C
- **B.** A, B
- **C.** B
- **D.** A, C

**Ans: A**
  
*Natural join of R(A,B) and S(B,C) has attributes A, B, C.*

---

## 3. SQL theory you can miss

**Q45.** Which one of the following is used to define the structure of the relation, deleting relations and relating schemas?

- **A.** DML(Data Manipulation Langauge)
- **B.** DDL(Data Definition Langauge)
- **C.** Query
- **D.** Relational Schema

**Ans: B**

**Q46.** Which one of the following provides the ability to query information from the database and to insert tuples into, delete tuples from, and modify tuples in the database?

- **A.** DML(Data Manipulation Langauge)
- **B.** DDL(Data Definition Langauge)
- **C.** Query
- **D.** Relational Schema

**Ans: A**

**Q47.** The basic data type char(n) is a _____ length character string and varchar(n) is _____ length character.

- **A.** Fixed, equal
- **B.** Equal, variable
- **C.** Fixed, variable
- **D.** Variable, equal

**Ans: C**

**Q48.** An attribute A of datatype varchar(20) has the value “Avi”. The attribute B of datatype char(20) has value ”Reed”. Here attribute A has ____ spaces and attribute B has ____ spaces.

- **A.** 3, 20
- **B.** 20, 4
- **C.** 20, 20
- **D.** 3, 4

**Ans: A**
  
*CHAR(n) is padded to n. VARCHAR stores actual length.*

**Q49.** To remove a relation from an SQL database, we use the ______ command.

- **A.** Delete
- **B.** Purge
- **C.** Remove
- **D.** Drop table

**Ans: D**

**Q50.** ’_ _ _ ’ matches any string of ______ three characters. ’_ _ _ %’ matches any string of at ______ three characters.

- **A.** Atleast, Exactly
- **B.** Exactly, Atleast
- **C.** Atleast, All
- **D.** All, Exactly

**Ans: B**
  
*_ = exactly one char. % = zero or more.*

**Q51.** _____ operator is used for appending two strings.

- **A.** &
- **B.** %
- **C.** ||
- **D.** _

**Ans: C**
  
*Standard SQL concatenates with ||. In MySQL, || is OR unless PIPES_AS_CONCAT is on; use CONCAT().*

**Q52.** For like predicate which of the following is true. i) % matches zero OF more characters. ii) _ matches exactly one CHARACTER.

- **A.** i-only
- **B.** ii-only
- **C.** i & ii
- **D.** None of the mentioned

**Ans: C**

**Q53.** _____ clause is an additional filter that is applied to the result.

- **A.** Select
- **B.** Group-by
- **C.** Having
- **D.** Order by

**Ans: C**
  
*WHERE filters rows. HAVING filters groups.*

**Q54.** A _____ indicates an absent value that may exist but be unknown or that may not exist at all.

- **A.** Empty tuple
- **B.** New value
- **C.** Null value
- **D.** Old value

**Ans: C**

**Q55.** The predicate in a where clause can involve Boolean operations such as and. The result of true and unknown is_______ false and unknown is _____ while unknown and unknown is _____

- **A.** Unknown, unknown, false
- **B.** True, false, unknown
- **C.** True, unknown, unknown
- **D.** Unknown, false, unknown

**Ans: D**
  
*3-valued logic: TRUE AND UNKNOWN = UNKNOWN; FALSE AND UNKNOWN = FALSE; UNKNOWN AND UNKNOWN = UNKNOWN.*

**Q56.** SELECT name FROM instructor WHERE salary IS NOT NULL; Selects

- **A.** Tuples with null value
- **B.** Tuples with no null values
- **C.** Tuples with any salary
- **D.** All of the mentioned

**Ans: B**

**Q57.** The result of _____unknown is unknown.

- **A.** Xor
- **B.** Or
- **C.** And
- **D.** Not

**Ans: D**
  
*NOT UNKNOWN = UNKNOWN.*

**Q58.** All aggregate functions except _____ ignore null values in their input collection.

- **A.** Count(attribute)
- **B.** Count(*)
- **C.** Avg
- **D.** Sum

**Ans: B**
  
*COUNT(*) counts rows. COUNT(col), SUM, AVG, MIN, MAX skip NULLs.*

**Q59.** A Boolean data type that can take values true, false, and________

- **A.** 1
- **B.** 0
- **C.** Null
- **D.** Unknown

**Ans: D**

**Q60.** The phrase “greater than at least one” is represented in SQL by _____

- **A.** < all
- **B.** < some
- **C.** > all
- **D.** > some

**Ans: D**
  
*> SOME / > ANY = greater than at least one. > ALL = greater than every value.*

**Q61.** We can test for the nonexistence of tuples in a subquery by using the _____ construct.

- **A.** Not exist
- **B.** Not exists
- **C.** Exists
- **D.** Exist

**Ans: B**

**Q62.** SQL applies predicates in the _______ clause after groups have been formed, so aggregate functions may be used.

- **A.** Group by
- **B.** With
- **C.** Where
- **D.** Having

**Ans: D**
  
*HAVING runs after GROUP BY, so aggregates are allowed.*

**Q63.** The EXISTS keyword will be true if:

- **A.** Any row in the subquery meets the condition only
- **B.** All rows in the subquery fail the condition only
- **C.** Both of these two conditions are met
- **D.** Neither of these two conditions is met

**Ans: A**

**Q64.** How can you find rows that do not match some specified condition?

- **A.** EXISTS
- **B.** Double use of NOT EXISTS
- **C.** NOT EXISTS
- **D.** None of the mentioned

**Ans: B**

**Q65.** Which of the following is the correct format for case statements.

- **A.** CASE WHEN pred1 ... result1 WHEN pred2 ... result2 . . . WHEN predn ... resultn ELSE result0 END
- **B.** CASE WHEN pred1 THEN result1 WHEN pred2 THEN result2 . . . WHEN predn THEN resultn ELSE result0 END
- **C.** CASE WHEN pred1 THEN result1 WHEN pred2 THEN result2 . . . WHEN predn THEN resultn ELSE result0
- **D.** All of the mentioned

**Ans: B**

**Q66.** The____condition allows a general predicate over the relations being joined.

- **A.** On
- **B.** Using
- **C.** Set
- **D.** Where

**Ans: A**

**Q67.** Which of the join operations do not preserve non matched tuples?

- **A.** Left outer join
- **B.** Right outer join
- **C.** Inner join
- **D.** Natural join

**Ans: C**
  
*INNER JOIN drops unmatched rows. OUTER JOIN keeps them.*

**Q68.** What type of join is needed when you wish to include rows that do not have matching values?

- **A.** Equi-join
- **B.** Natural join
- **C.** Outer join
- **D.** All of the mentioned

**Ans: C**

**Q69.** Which join refers to join records from the right table that have no matching key in the left table are include in the result set:

- **A.** Left outer join
- **B.** Right outer join
- **C.** Full outer join
- **D.** Half outer join

**Ans: B**
  
*RIGHT JOIN keeps unmatched right-table rows.*

**Q70.** Which of the following creates a virtual relation for storing the query?

- **A.** Function
- **B.** View
- **C.** Procedure
- **D.** None of the mentioned

**Ans: B**

**Q71.** Materialised views make sure that

- **A.** View definition is kept stable
- **B.** View definition is kept up-to-date
- **C.** View definition is verified for error
- **D.** View is deleted after specified time

**Ans: B**
  
*Materialized view stores the result and must be refreshed.*

**Q72.** Which of the following is used at the end of the view to reject the tuples which do not satisfy the condition in where clause?

- **A.** With
- **B.** Check
- **C.** With check
- **D.** All of the mentioned

**Ans: C**

---

## 4. DDL, constraints, index, DCL, views

**Q73.** DELETE FROM r; //r - relation This command performs which of the following action?

- **A.** Remove relation
- **B.** Clear relation entries
- **C.** Delete fields
- **D.** Delete rows

**Ans: B**
  
*DELETE FROM r clears rows and keeps the table. DROP removes the table.*

**Q74.** To include integrity constraint in an existing relation use :

- **A.** Create table
- **B.** Modify table
- **C.** Alter table
- **D.** Drop table

**Ans: C**

**Q75.** Which of the following is not an integrity constraint?

- **A.** Not null
- **B.** Positive
- **C.** Unique
- **D.** Check ‘predicate’

**Ans: B**

**Q76.** Which of the following can be addressed by enforcing a referential integrity constraint?

- **A.** All phone numbers must include the area code
- **B.** Certain fields are required (such as the email address, or phone number) before the record is accepted
- **C.** Information on the customer must be known before anything can be sold to that customer
- **D.** When entering an order quantity, the user must input a number and not some text (i.e., 12 rather than ‘a dozen’)

**Ans: C**

**Q77.** A ________ on an attribute of a relation is a data structure that allows the database system to find those tuples in the relation that have a specified value for that attribute efficiently, without scanning through all the tuples of the relation.

- **A.** Index
- **B.** Reference
- **C.** Assertion
- **D.** Timestamp

**Ans: A**

**Q78.** Create index studentID_index on student(ID); Here which one denotes the relation for which index is created?

- **A.** StudentID_index
- **B.** ID
- **C.** StudentID
- **D.** Student

**Ans: D**

**Q79.** Which of the following is used to store movie and image files?

- **A.** Clob
- **B.** Blob
- **C.** Binary
- **D.** Image

**Ans: B**

**Q80.** Values of one type can be converted to another domain using which of the following?

- **A.** Cast
- **B.** Drop type
- **C.** Alter type
- **D.** Convert

**Ans: A**

**Q81.** Which of the following statements creates a new table temp instructor that has the same schema as an instructor.

- **A.** create table temp_instructor;
- **B.** Create table temp_instructor like instructor;
- **C.** Create Table as temp_instructor;
- **D.** Create table like temp_instructor;

**Ans: B**

**Q82.** Which of the following statement is used to remove the privilege from the user Amir?

- **A.** Remove update on department from Amir
- **B.** Revoke update on employee from Amir
- **C.** Delete select on department from Raj
- **D.** Grant update on employee from Amir

**Ans: B**

**Q83.** If we wish to grant a privilege and to allow the recipient to pass the privilege on to other users, we append the __________ clause to the appropriate grant command.

- **A.** With grant
- **B.** Grant user
- **C.** Grant pass privelege
- **D.** With grant option

**Ans: D**

**Q84.** What SQL statement is used to create a copy of an existing table?

- **A.** COPY TABLE
- **B.** CLONE TABLE
- **C.** DUPLICATE TABLE
- **D.** CREATE TABLE AS

**Ans: D**

**Q85.** What SQL command is used to add a new column to an existing table?

- **A.** APPEND COLUMN
- **B.** ALTER TABLE
- **C.** MODIFY TABLE
- **D.** ADD COLUMN

**Ans: B**
  
*MySQL adds a column with ALTER TABLE ... ADD COLUMN ..., not a standalone ADD COLUMN.*

---

## 5. Transactions

**Q86.** What is a transaction in the context of a relational database?

- **A.** A set of SQL commands executed simultaneously.
- **B.** A procedure that returns a result set.
- **C.** A single SQL statement.
- **D.** A sequence of SQL statements treated as a single unit of work.

**Ans: D**

**Q87.** What is the purpose of the "ROLLBACK" statement in SQL?

- **A.** To commit a transaction and save changes.
- **B.** To release locks on database objects.
- **C.** To undo changes made during the current transaction.
- **D.** To retrieve data from a database.

**Ans: C**

**Q88.** A _________ consists of a sequence of query and/or update statements.

- **A.** Transaction
- **B.** Commit
- **C.** Rollback
- **D.** Flashback

**Ans: A**

**Q89.** Which of the following makes the transaction permanent in the database?

- **A.** View
- **B.** Commit
- **C.** Rollback
- **D.** Flashback

**Ans: B**

**Q90.** Consider the following action: TRANSACTION..... Commit; ROLLBACK; What does Rollback do?

- **A.** Undoes the transactions before commit
- **B.** Clears all transactions
- **C.** Redoes the transactions before commit
- **D.** No action

**Ans: D**
  
*After COMMIT, ROLLBACK cannot undo that transaction.*

**Q91.** In case of any shut down during transaction before commit which of the following statement is done automatically?

- **A.** View
- **B.** Commit
- **C.** Rollback
- **D.** Flashback

**Ans: C**
  
*Crash before COMMIT => automatic ROLLBACK (atomicity).*

**Q92.** ______ will undo all statements up to commit?

- **A.** Transaction
- **B.** Flashback
- **C.** Rollback
- **D.** Abort

**Ans: C**

---

## 6. Procedures, functions, triggers

**Q93.** Which of the following is used to input the entry and give the result in a variable in a procedure?

- **A.** Put and get
- **B.** Get and put
- **C.** Out and In
- **D.** In and out

**Ans: D**

**Q94.** The format for compound statement is

- **A.** Begin ……. end
- **B.** Begin atomic……. end
- **C.** Begin ……. repeat
- **D.** Both Begin ……. end and Begin atomic……. end

**Ans: D**

**Q95.** Repeat sequence of statements; __________________ end repeat Fill in the correct option :

- **A.** While Condition
- **B.** Until variable
- **C.** Until boolean expression
- **D.** Until 0

**Ans: C**

**Q96.** A __________ is a special kind of a store procedure that executes in response to certain action on the table like insertion, deletion or updation of data.

- **A.** Procedures
- **B.** Triggers
- **C.** Functions
- **D.** None of the mentioned

**Ans: B**

**Q97.** The CREATE TRIGGER statement is used to create the trigger. THE _____ clause specifies the table name on which the trigger is to be attached. The ______ specifies that this is an AFTER INSERT trigger.

- **A.** for insert, on
- **B.** On, for insert
- **C.** For, insert
- **D.** None of the mentioned

**Ans: B**

**Q98.** Which prefixes are available to Oracle triggers?

- **A.** : new only
- **B.** : old only
- **C.** Both :new and : old
- **D.** Neither :new nor : old

**Ans: C**
  
*Oracle uses :NEW / :OLD. MySQL triggers use NEW.col and OLD.col.*

---

## 7. Ranking, window, OLAP

**Q99.** In rank() function if one value is shared by two tuples then

- **A.** The rank order continues as counting numbers
- **B.** The rank order continues by leaving one rank in the middle
- **C.** The user specifies the order
- **D.** The order does not change

**Ans: B**
  
*RANK leaves gaps after ties: 1, 2, 2, 4. DENSE_RANK does not: 1, 2, 2, 3.*

**Q100.** The __________ function that does not create gaps in the ordering.

- **A.** Intense_rank()
- **B.** Continue_rank()
- **C.** Default_rank()
- **D.** Dense_rank()

**Ans: D**
  
*DENSE_RANK has no gaps.*

**Q101.** If there are n tuples in the partition and the rank of the tuple is r, then its ________ is defined as (r −1)/(n−1).

- **A.** Ntil()
- **B.** Cum_rank
- **C.** Percent_rank
- **D.** rank()

**Ans: C**
  
*PERCENT_RANK = (rank - 1) / (n - 1).*

**Q102.** Inorder to simplify the null value confusion in the rank function we can specify

- **A.** Not Null
- **B.** Nulls last
- **C.** Nulls first
- **D.** Either Nulls last or first

**Ans: D**

**Q103.** The functions which construct histograms and use buckets for ranking is

- **A.** Rank()
- **B.** Newtil()
- **C.** Ntil()
- **D.** None of the mentioned

**Ans: C**

**Q104.** OLAP stands for

- **A.** Online analytical processing
- **B.** Online analysis processing
- **C.** Online transaction processing
- **D.** Online aggregate processing

**Ans: A**

**Q105.** The process of viewing the cross-tab (Single dimensional) with a fixed value of one attribute is

- **A.** Slicing
- **B.** Dicing
- **C.** Pivoting
- **D.** Both Slicing and Dicing

**Ans: A**
  
*Slice = fix one dimension. Dice = fix a sub-cube. Pivot = rotate axes.*

**Q106.** The operation of moving from finer-granularity data to a coarser granularity (by means of aggregation) is called a ________

- **A.** Rollup
- **B.** Drill down
- **C.** Dicing
- **D.** Pivoting

**Ans: A**
  
*Roll-up = finer to coarser. Drill-down = coarser to finer.*

**Q107.** { (item name, color, clothes size), (item name, color), (item name, clothes size), (color, clothes size), (item name), (color), (clothes size), () } This can be achieved by using which of the following ?

- **A.** group by rollup
- **B.** group by cubic
- **C.** group by
- **D.** none of the mentioned

**Ans: D**
  
*That full lattice is CUBE, not ROLLUP. ROLLUP is hierarchical.*

**Q108.** What do data warehouses support?

- **A.** OLAP
- **B.** OLTP
- **C.** OLAP and OLTP
- **D.** Operational databases

**Ans: A**

---

## 8. ER model

**Q109.** An ________ is a set of entities of the same type that share the same properties, or attributes.

- **A.** Entity set
- **B.** Attribute set
- **C.** Relation set
- **D.** Entity model

**Ans: A**

**Q110.** The function that an entity plays in a relationship is called that entity’s _____________

- **A.** Participation
- **B.** Position
- **C.** Role
- **D.** Instance

**Ans: C**

**Q111.** The attribute name could be structured as an attribute consisting of first name, middle initial, and last name. This type of attribute is called

- **A.** Simple attribute
- **B.** Composite attribute
- **C.** Multivalued attribute
- **D.** Derived attribute

**Ans: B**

**Q112.** The attribute AGE is calculated from DATE_OF_BIRTH. The attribute AGE is

- **A.** Single valued
- **B.** Multi valued
- **C.** Composite
- **D.** Derived

**Ans: D**

**Q113.** Which of the following can be a multivalued attribute?

- **A.** Phone_number
- **B.** Name
- **C.** Date_of_birth
- **D.** All of the mentioned

**Ans: A**

**Q114.** _____________ express the number of entities to which another entity can be associated via a relationship set.

- **A.** Mapping Cardinality
- **B.** Relational Cardinality
- **C.** Participation Constraints
- **D.** None of the mentioned

**Ans: A**

**Q115.** An entity in A is associated with at most one entity in B, and an entity in B is associated with at most one entity in A.This is called as

- **A.** One-to-many
- **B.** One-to-one
- **C.** Many-to-many
- **D.** Many-to-one

**Ans: B**
  
*1:1 = at most one on both sides.*

**Q116.** An entity in A is associated with at most one entity in B. An entity in B, however, can be associated with any number (zero or more) of entities in A.

- **A.** One-to-many
- **B.** One-to-one
- **C.** Many-to-many
- **D.** Many-to-one

**Ans: D**
  
*If A has at most one B, and B can have many A, that is many-to-one from A to B.*

**Q117.** The entity relationship set is represented in E-R diagram as

- **A.** Double diamonds
- **B.** Undivided rectangles
- **C.** Dashed lines
- **D.** Diamond

**Ans: D**

**Q118.** Consider a directed line(->) from the relationship set advisor to both entity sets instructor and student. This indicates _________ cardinality

- **A.** One to many
- **B.** One to one
- **C.** Many to many
- **D.** Many to one

**Ans: B**
  
*Arrow into both sides in this bank means 1:1 advisor mapping.*

**Q119.** An entity set that does not have sufficient attributes to form a primary key is termed a __________

- **A.** Strong entity set
- **B.** Variant set
- **C.** Weak entity set
- **D.** Variable set

**Ans: C**
  
*Weak entity has no own full PK; needs identifying owner + partial key.*

**Q120.** Weak entity set is represented as

- **A.** Underline
- **B.** Double line
- **C.** Double diamond
- **D.** Double rectangle

**Ans: D**

**Q121.** The total participation by entities is represented in E-R diagram as

- **A.** Dashed line
- **B.** Double line
- **C.** Double rectangle
- **D.** Circle

**Ans: B**
  
*Total participation = double line. Partial = single line.*

**Q122.** Given the basic ER and relational models, which of the following is INCORRECT?

- **A.** An attribute of an entity can have more than one value
- **B.** An attribute of an entity can be composite
- **C.** In a row of a relational table, an attribute can have more than one value
- **D.** In a row of a relational table, an attribute can have exactly one value or a NULL value

**Ans: C**
  
*A relational cell holds one atomic value or NULL, not a set.*

**Q123.** In E-R diagram generalization is represented by

- **A.** Ellipse
- **B.** Dashed ellipse
- **C.** Rectangle
- **D.** Triangle

**Ans: D**

**Q124.** What is a relationship called when it is maintained between two entities?

- **A.** Unary
- **B.** Binary
- **C.** Ternary
- **D.** Quaternary

**Ans: B**

**Q125.** The entity set person is classified as student and employee. This process is called _________

- **A.** Generalization
- **B.** Specialization
- **C.** Inheritance
- **D.** Constraint generalization

**Ans: B**
  
*Specialization = top-down split. Generalization = bottom-up merge.*

**Q126.** Which relationship is used to represent a specialization entity?

- **A.** ISA
- **B.** AIS
- **C.** ONIS
- **D.** WHOIS

**Ans: A**

**Q127.** The refinement from an initial entity set into successive levels of entity subgroupings represents a ________ design process in which distinctions are made explicit.

- **A.** Hierarchy
- **B.** Bottom-up
- **C.** Top-down
- **D.** Radical

**Ans: C**

**Q128.** There are similarities between the instructor entity set and the secretary entity set in the sense that they have several attributes that are conceptually the same across the two entity sets: namely, the identifier, name, and salary attributes. This process is called

- **A.** Commonality
- **B.** Specialization
- **C.** Generalization
- **D.** Similarity

**Ans: C**

**Q129.** If an entity set is a lower-level entity set in more than one ISA relationship, then the entity set has

- **A.** Hierarchy
- **B.** Multilevel inheritance
- **C.** Single inheritance
- **D.** Multiple inheritance

**Ans: D**

**Q130.** A _____________ constraint requires that an entity belong to no more than one lower-level entity set.

- **A.** Disjointness
- **B.** Uniqueness
- **C.** Special
- **D.** Relational

**Ans: A**
  
*Disjoint = at most one subclass. Overlap = can be in many.*

**Q131.** Consider the employee work-team example, and assume that certain employees participate in more than one work team. A given employee may therefore appear in more than one of the team entity sets that are lower level entity sets of employee. Thus, the generalization is _____________

- **A.** Overlapping
- **B.** Disjointness
- **C.** Uniqueness
- **D.** Relational

**Ans: A**

**Q132.** The completeness constraint may be one of the following: Total generalization or specialization, Partial generalization or specialization. Which is the default?

- **A.** Total
- **B.** Partial
- **C.** Should be specified
- **D.** Cannot be determined

**Ans: B**

---

## 9. FD and normalization

**Q133.** In a relational database, what does the term "functional dependency" describe?

- **A.** A relationship between tables in a database
- **B.** A set of attributes that determines another set of attributes
- **C.** A way to link records from different relations
- **D.** A type of data integrity constraint

**Ans: B**

**Q134.** What is the Boyce-Codd Normal Form (BCNF) in database design?

- **A.** A stronger form of Third Normal Form (3NF)
- **B.** A way to define primary keys for a relation
- **C.** A method for designing non-relational databases
- **D.** A form of data encryption

**Ans: A**

**Q135.** What is a functional dependency in a relation?

- **A.** A unique key that identifies a tuple
- **B.** A constraint that ensures no null values in a column
- **C.** A constraint specifying how one set of attributes determines another
- **D.** A type of join operation in SQL

**Ans: C**

**Q136.** Which normal form allows multivalued dependencies to be removed?

- **A.** First Normal Form (1NF)
- **B.** Second Normal Form (2NF)
- **C.** Third Normal Form (3NF)
- **D.** Fourth Normal Form (4NF)

**Ans: D**

**Q137.** Functional dependencies are a generalization of

- **A.** Key dependencies
- **B.** Relation dependencies
- **C.** Database dependencies
- **D.** None of the mentioned

**Ans: A**

**Q138.** Consider the relation given below and ind the maximum normal form applicable to them i. R(A, B) WITH productions { A --> B } ii. R(A, B) WITH productions { B --> A } iii. R(A, B) WITH productions {A —> B, B --> A } iv. R(A, B, C) WITH productions {A -->B, B --> A, AB --> C }

- **A.** i, ii and iii are in 3NF and iv is in BCNF
- **B.** i and ii are in BCNF and iii and iv are in 3NF
- **C.** All are in 3NF
- **D.** All are in BCNF

**Ans: D**
  
*In these small relations every determinant is a key, so all are in BCNF.*

**Q139.** Which one is based on multi-valued dependency:

- **A.** First
- **B.** Second
- **C.** Third
- **D.** Fourth

**Ans: D**

**Q140.** If a relation is in BCNF, then it is also in

- **A.** 1 NF
- **B.** 2 NF
- **C.** 3 NF
- **D.** All of the mentioned

**Ans: D**
  
*BCNF => 3NF => 2NF => 1NF.*

**Q141.** If every non-key attribute is functionally dependent primary key, then the relation will be in

- **A.** First normal form
- **B.** Second normal form
- **C.** Third form
- **D.** Fourth normal form

**Ans: B**
  
*No partial dependency on a composite key => 2NF.*

**Q142.** If an attribute of a composite key is dependent on an attribute of the other composite key, a normalization called _____ is needed.

- **A.** DKNF
- **B.** BCNF
- **C.** Fourth
- **D.** Third

**Ans: B**
  
*If a non-key or other key-part determines something, BCNF is the usual fix.*

**Q143.** A dependency exist between two columns when

- **A.** Together they constitute a composite key for the table
- **B.** Knowing the value in one column determines the value stored in another column
- **C.** The table is in 3NF
- **D.** Together they constitute a foreign key

**Ans: B**
  
*A dependency means one column's value determines another. Composite key is a different idea.*

---


## 10. Only these query traps (skip the rest of the query dumps)

These are the query MCQs from the PDF that are easy to mark wrong. Full “pick the 8-line SQL” sets are left out.

**T1.** Highest total balance: which pattern is valid?
- **A.** `WHERE TotalBalance = MAX(TotalBalance)`
- **B.** `WHERE TotalBalance = (SELECT MAX(TotalBalance) FROM Customers)`
- **C.** `GROUP BY Name HAVING TotalBalance = MAX(TotalBalance)`
- **D.** `WHERE TotalBalance = MAX(TotalBalance) GROUP BY Name`

**Ans: B**  
*`MAX()` cannot sit in `WHERE`. Use a subquery or `ORDER BY ... LIMIT 1`.*

**T2.** Average number of orders per customer:
- **A.** `SELECT AVG(COUNT(order_id)) FROM Orders`
- **B.** `SELECT AVG(order_count) FROM (SELECT customer_id, COUNT(order_id) AS order_count FROM Orders GROUP BY customer_id) AS s`
- **C.** `SELECT AVG(COUNT(order_id)) FROM Orders GROUP BY customer_id`
- **D.** Nested aggregates directly in one SELECT without a subquery

**Ans: B**  
*You cannot nest `AVG(COUNT())`. Count per group first, then average.*

**T3.** `COUNT(*)` vs `COUNT(col)` if a table has 5 rows and `commission` has 2 NULLs:
- **A.** 3 and 3
- **B.** 5 and 5
- **C.** 5 and 3
- **D.** 3 and 5

**Ans: C**  
*`COUNT(*)` = 5. `COUNT(commission)` = 3.*

**T4.** Customers with orders but no reservation: safest idea?
- **A.** `LEFT JOIN Reservations ... WHERE reservation_id IS NULL` plus a check that an order exists
- **B.** `customer_id NOT IN (SELECT customer_id FROM Reservations)` always, even if that subquery can return NULL
- **C.** `INNER JOIN Reservations`
- **D.** `GROUP BY` without join/filter

**Ans: A**  
*`NOT IN` fails if the subquery returns NULL. Prefer `NOT EXISTS` or `LEFT JOIN ... IS NULL`.*

**T5.** Last transaction per customer:
- **A.** `WHERE transaction_id = MAX(transaction_id)`
- **B.** Correlated subquery: `transaction_id = (SELECT MAX(transaction_id) FROM transactions t2 WHERE t2.customer_id = t1.customer_id)`
- **C.** `GROUP BY customer_id` alone, with no MAX
- **D.** `WHERE transaction_id = (SELECT MAX(transaction_id) FROM transactions)`  -- this is global max only

**Ans: B**  
*Per-customer max needs correlation or a grouped subquery joined back.*

**T6.** `SELECT * FROM R, S` equals
- **A.** Natural join
- **B.** Cross join
- **C.** Inner join on PK
- **D.** Union

**Ans: B**

**T7.** Find departments with more than 3 employees:
- **A.** `WHERE COUNT(*) > 3`
- **B.** `GROUP BY dept HAVING COUNT(*) > 3`
- **C.** `GROUP BY dept WHERE COUNT(*) > 3`
- **D.** `HAVING COUNT(*) > 3` without GROUP BY, expecting one row per dept

**Ans: B**

**T8.** Customers who have **both** a savings and a checking account:
- **A.** `WHERE account_type = 'savings' AND account_type = 'checking'`
- **B.** `WHERE account_type = 'savings' OR account_type = 'checking'`
- **C.** `customer_id IN (savings ids) AND customer_id IN (checking ids)`
- **D.** Join accounts and use the same AND on one row

**Ans: C**  
*One row cannot have two account types. Intersect the two customer-id sets.*

---

Skipped on purpose: doctor/hospital query sets, flight query sets, restaurant schema trivia, repeated “what does SELECT do” questions, JDBC/COBOL, and PDF items with broken answers.
