/**
 * seed-papers.js  (PDFKit version — real questions)
 * Deletes all existing papers, then uploads fresh ones with real subject questions.
 * Run: node seed-papers.js
 */
const fs     = require("fs");
const path   = require("path");
const PDFDoc = require("pdfkit");

const API = "http://localhost:3001";

// ── Real questions per course ─────────────────────────────────────────────────
const QUESTION_BANK = {

  "GST 111": {
    sectionATitle: "SECTION A (40 Marks) — Answer ALL Questions",
    sectionBTitle: "SECTION B (60 Marks) — Answer any THREE Questions",
    sectionA: [
      "Define communication and identify FOUR elements of the communication process. Give one example of each element. [8 marks]",
      "Distinguish between verbal and non-verbal communication. Provide THREE examples of non-verbal cues used in academic settings. [8 marks]",
      "What is a topic sentence? Write a well-developed paragraph of at least 8 sentences on the topic: \"The importance of education in Nigeria\". [12 marks]",
      "Identify and correct FIVE grammatical errors in the following passage:\n\"The committee have decided to postponed their meeting. Each of the students were asked to submitted their assignments before the dead-line. He work very hardly every day.\" [12 marks]",
    ],
    sectionB: [
      "Write a formal letter to the Vice-Chancellor of your university requesting an extension of the examination timetable. Your letter should follow the correct format and contain at least THREE valid reasons. [20 marks]",
      "Explain the concept of reading comprehension. Discuss any FOUR strategies a student can use to improve reading comprehension skills, with examples. [20 marks]",
      "What is an essay? Describe the THREE main parts of an essay and write a short essay (minimum 250 words) on: \"Social media: a blessing or a curse?\" [20 marks]",
      "Discuss the concept of summarisation. Read the following passage and write a summary in not more than 120 words:\n\"Education is the cornerstone of development in any nation. Without a sound educational system, the citizenry cannot participate meaningfully in the governance and economic development of their country. It is through education that individuals acquire the knowledge, skills, and values necessary for productive and responsible citizenship. In Nigeria, the Federal Government recognises this and has, over the years, invested substantially in educational infrastructure, curriculum development, and teacher training. However, challenges such as inadequate funding, poor infrastructure, and out-of-school children continue to hamper progress. Experts argue that a reorientation of values and a commitment to educational excellence at all levels are essential if Nigeria is to achieve its full potential.\" [20 marks]",
      "Explain FIVE common barriers to effective communication in a university environment and suggest practical ways to overcome each barrier. [20 marks]",
    ],
  },

  "MTH 101": {
    sectionATitle: "SECTION A (40 Marks) — Answer ALL Questions",
    sectionBTitle: "SECTION B (60 Marks) — Answer any THREE Questions",
    sectionA: [
      "Simplify the following expressions:\n(a) (3x² − 2x + 5) − (x² + 4x − 3)\n(b) (2x + 3)(3x − 4)\n(c) Factorise completely: 6x² + 7x − 3 [12 marks]",
      "Solve the following equations:\n(a) 2x² − 5x − 3 = 0  using the quadratic formula\n(b) |3x − 2| = 7\n(c) 2^(x+1) = 32 [12 marks]",
      "Given the sets A = {1, 2, 3, 4, 5, 6}, B = {2, 4, 6, 8} and C = {1, 3, 5, 7}:\n(a) Find A ∩ B, A ∪ C, and (A ∪ B)'\n(b) Verify that n(A ∪ B) = n(A) + n(B) − n(A ∩ B) [8 marks]",
      "Evaluate:\n(a) log₂ 64 − log₂ 4\n(b) log₃(1/27)\n(c) If log₁₀ 2 = 0.3010, find log₁₀ 50 without a calculator [8 marks]",
    ],
    sectionB: [
      "A. Using the principle of mathematical induction, prove that:\n1 + 2 + 3 + ... + n = n(n+1)/2  for all positive integers n.\nB. Find the sum of the first 20 terms of the arithmetic progression: 3, 7, 11, 15, … [20 marks]",
      "A. Find the equation of the straight line passing through the points (2, −1) and (4, 3). Hence find where this line crosses the x-axis and y-axis.\nB. Find the distance between the points (−3, 4) and (5, −2) and the midpoint of the segment joining them. [20 marks]",
      "A. Solve the simultaneous equations:\n  3x + 2y = 12\n  5x − 3y = 1\nB. A box contains 6 red balls and 4 blue balls. Two balls are drawn at random without replacement. Find the probability that:\n  (i) both balls are red  (ii) one ball of each colour is drawn [20 marks]",
      "A. For the function f(x) = x³ − 3x² − 9x + 5, find:\n  (i) f'(x) and the values of x for which f'(x) = 0\n  (ii) Determine whether each stationary point is a maximum or minimum\nB. Evaluate: ∫(2x³ − 4x + 3) dx between limits x = 1 and x = 3 [20 marks]",
      "A. Expand (1 + 2x)⁵ using the Binomial Theorem. Hence find the value when x = 0.1\nB. The third term of a geometric progression is 12 and the sixth term is 96. Find the first term, common ratio, and the sum of the first 8 terms. [20 marks]",
    ],
  },

  "MTH 102": {
    sectionATitle: "SECTION A (40 Marks) — Answer ALL Questions",
    sectionBTitle: "SECTION B (60 Marks) — Answer any THREE Questions",
    sectionA: [
      "Differentiate the following from first principles or using standard rules:\n(a) f(x) = 3x⁴ − 2x³ + 5x − 7\n(b) f(x) = (2x + 1)(x² − 3)\n(c) f(x) = sin(3x) + e^(2x) [12 marks]",
      "Evaluate the following integrals:\n(a) ∫(5x⁴ − 3x² + 2) dx\n(b) ∫sin(2x) dx\n(c) ∫₀² (x² + 1) dx [12 marks]",
      "Find the limits:\n(a) lim(x→3) (x² − 9)/(x − 3)\n(b) lim(x→0) sin(x)/x\n(c) lim(x→∞) (3x² − 2x)/(x² + 5) [8 marks]",
      "Given the matrix A = [[2, 1], [3, 4]] and B = [[1, 0], [2, 3]]:\n(a) Find AB and BA. Is matrix multiplication commutative here?\n(b) Find det(A) and A⁻¹ [8 marks]",
    ],
    sectionB: [
      "A. Find the area enclosed between the curves y = x² and y = 2x.\nB. A particle moves so that its displacement s metres from a fixed point after t seconds is given by s = t³ − 6t² + 9t. Find:\n  (i) the velocity when t = 2  (ii) when the particle is at rest  (iii) the acceleration when t = 3 [20 marks]",
      "A. Test for convergence of the series: Σ(n=1 to ∞) 1/n² and Σ(n=1 to ∞) 1/n using appropriate tests.\nB. Find the Maclaurin series expansion for f(x) = eˣ up to the x⁴ term. Use it to approximate e^0.5. [20 marks]",
      "A. Solve the differential equation: dy/dx + 2y = 4, given that y(0) = 3.\nB. Solve: d²y/dx² − 5(dy/dx) + 6y = 0 [20 marks]",
      "A. For the function f(x, y) = x³ + 2x²y − y³, find ∂f/∂x and ∂f/∂y.\nB. Find the equation of the tangent and normal to the curve y = x³ − x at the point (2, 6). [20 marks]",
      "A. Apply L'Hôpital's Rule to evaluate: lim(x→0) (eˣ − 1 − x)/x²\nB. Find the volume of solid of revolution formed when the curve y = √x is rotated 360° about the x-axis between x = 0 and x = 4. [20 marks]",
    ],
  },

  "CSC 201": {
    sectionATitle: "SECTION A (40 Marks) — Answer ALL Questions",
    sectionBTitle: "SECTION B (60 Marks) — Answer any THREE Questions",
    sectionA: [
      "Write a C program that reads 10 integers from the user and outputs:\n(a) The sum of all positive numbers\n(b) The count of negative numbers\n(c) The largest value entered [12 marks]",
      "Explain the difference between:\n(a) while loop and do-while loop — give an example of each\n(b) break and continue statements with examples\n(c) Local and global variables [12 marks]",
      "Trace the output of the following C code:\n  int a = 5, b = 3;\n  printf(\"%d\\n\", a > b ? a*b : a+b);\n  for(int i = 1; i <= a; i += 2)\n    printf(\"%d \", i);\n  int arr[] = {2,4,6,8};\n  for(int j = 3; j >= 0; j--)\n    printf(\"%d \", arr[j]); [8 marks]",
      "Define a function in C called `factorial` that takes a non-negative integer n and returns n! recursively. Write a main function that calls it for n = 5 and prints the result. [8 marks]",
    ],
    sectionB: [
      "A. Write a C program that defines a struct `Student` with fields: name (string), matric (string), and GPA (float). Create an array of 3 students, populate it, and display them sorted by GPA in descending order.\nB. Explain the difference between arrays and pointers in C. Write a function that uses pointer arithmetic to reverse a character array in-place. [20 marks]",
      "A. Explain the concept of functions in C programming. Write a program with functions to: (i) check if a number is prime (ii) print all primes from 1 to 100.\nB. Describe the four pillars of Object-Oriented Programming. How are these achieved in C++ compared to C? [20 marks]",
      "A. Write a C program to implement a simple calculator that performs +, −, ×, ÷ using a switch statement. Handle division by zero.\nB. Explain file handling in C. Write a program that writes 5 student names to a file \"students.txt\" then reads and prints them back. [20 marks]",
      "A. Explain dynamic memory allocation in C. Using malloc/free, write a program that allocates an array of n integers (n entered by the user), fills it with squares of indices, prints it, then frees the memory.\nB. What is recursion? Write a recursive C function for the Fibonacci sequence and show its call tree for F(5). Compare iterative vs recursive solutions. [20 marks]",
      "A. Describe the different data types in C (int, float, double, char, long). Write a program demonstrating overflow in integer arithmetic.\nB. Explain pre-processor directives in C (#define, #include, #ifdef). Write a program that uses macros to find the maximum of two numbers. [20 marks]",
    ],
  },

  "CSC 202": {
    sectionATitle: "SECTION A (40 Marks) — Answer ALL Questions",
    sectionBTitle: "SECTION B (60 Marks) — Answer any THREE Questions",
    sectionA: [
      "Construct a truth table for: (p → q) ∧ (¬q → ¬p). Is this a tautology? Justify your answer. [8 marks]",
      "Using Boolean algebra, simplify: F = A'BC + AB'C + ABC' + ABC. Hence draw the simplified logic circuit. [10 marks]",
      "Prove by mathematical induction that: n³ + 2n is divisible by 3 for all positive integers n. [10 marks]",
      "Let A = {1,2,3,4,5,6} and R be the relation on A defined by: aRb if and only if (a − b) is divisible by 2. Show that R is an equivalence relation and find all equivalence classes. [12 marks]",
    ],
    sectionB: [
      "A. Draw the Hasse diagram for the partial order (divisibility) on the set {1, 2, 3, 4, 6, 8, 12}. Identify all maximal, minimal, greatest, and least elements.\nB. How many 4-digit numbers can be formed from digits 1–9 if: (i) repetition is allowed, (ii) no repetition, (iii) the number must be even with no repetition? [20 marks]",
      "A. Define a graph. Explain with examples: complete graph, bipartite graph, Eulerian path, and Hamiltonian cycle.\nB. For the graph G with vertices {A,B,C,D,E} and edges {AB, AC, BC, BD, CD, DE}, find: the degree of each vertex, an adjacency matrix, and whether an Eulerian circuit exists. Justify. [20 marks]",
      "A. Define a tree. Prove that a tree with n vertices has exactly n−1 edges.\nB. Construct a binary search tree by inserting the keys: 50, 30, 70, 20, 40, 60, 80. Then perform in-order, pre-order, and post-order traversals. [20 marks]",
      "A. Explain the Pigeonhole Principle and apply it to prove: in any group of 13 people, at least 2 must share the same birth month.\nB. In how many ways can 8 people sit at a round table? How many arrangements are possible if two specific people must always sit together? [20 marks]",
      "A. Explain recurrence relations. Solve the recurrence T(n) = 2T(n/2) + n using the Master Theorem. What is the Big-O complexity?\nB. Define a lattice. Show that the power set of {a, b, c} ordered by ⊆ is a lattice and draw its Hasse diagram. [20 marks]",
    ],
  },

  "CSC 211": {
    sectionATitle: "SECTION A (40 Marks) — Answer ALL Questions",
    sectionBTitle: "SECTION B (60 Marks) — Answer any THREE Questions",
    sectionA: [
      "Convert the following:\n(a) (10110101)₂ to decimal and hexadecimal\n(b) (347)₈ to binary and decimal\n(c) (2AF)₁₆ to binary and decimal\n(d) Perform: (1011)₂ + (0110)₂ and (10110)₂ − (01011)₂ [12 marks]",
      "With a neat diagram, explain the Von Neumann architecture. State the function of each unit: CPU, Memory, Input/Output, and System Bus. [10 marks]",
      "Explain the following CPU concepts:\n(a) Instruction cycle (fetch-decode-execute)\n(b) Registers: PC, IR, MAR, MDR, ACC\n(c) The role of clock speed in CPU performance [10 marks]",
      "Describe the memory hierarchy in a modern computer system. Compare Cache memory, RAM, and Secondary Storage in terms of speed, cost, and capacity. [8 marks]",
    ],
    sectionB: [
      "A. Explain the organisation of a CPU in detail, including the ALU, control unit, and register file. Draw a block diagram.\nB. Describe the concept of pipelining. Using a 5-stage pipeline (IF, ID, EX, MEM, WB), show a timing diagram for executing 4 instructions. What is the speedup over non-pipelined execution? [20 marks]",
      "A. Explain addressing modes in computer architecture: immediate, direct, indirect, register, register-indirect, relative. Give an assembly example for each.\nB. A computer has 4 GB RAM. How many address bits are needed? If the word size is 32 bits, how many words can be stored? [20 marks]",
      "A. Compare RISC and CISC architectures. Which would you recommend for a mobile processor and why?\nB. Explain cache memory operation including direct mapping, associative mapping, and set-associative mapping. Calculate the number of cache lines for a 64 KB cache with 32-byte blocks. [20 marks]",
      "A. Describe the different types of buses in a computer system (data bus, address bus, control bus) and explain bus arbitration.\nB. Explain the concept of virtual memory, demand paging, and page replacement algorithms (FIFO, LRU). Given the reference string 1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5 with 3 page frames, find the page faults using LRU. [20 marks]",
      "A. Explain input/output organisation: programmed I/O, interrupt-driven I/O, and DMA. Discuss the advantage of DMA over programmed I/O.\nB. Describe the different types of secondary storage devices (HDD, SSD, optical). Explain how data is stored and retrieved from a Hard Disk Drive. [20 marks]",
    ],
  },

  "CSC 301": {
    sectionATitle: "SECTION A (40 Marks) — Answer ALL Questions",
    sectionBTitle: "SECTION B (60 Marks) — Answer any THREE Questions",
    sectionA: [
      "Define Big-O notation. Determine the time complexity of the following code segments and justify:\n(a) A single for-loop that runs n times\n(b) Two nested for-loops, each running n times\n(c) Binary search on a sorted array of n elements [10 marks]",
      "Implement a stack using an array in C/C++. Your implementation must include: push, pop, peek, isEmpty, and isFull operations. Write code and show how it handles stack overflow. [12 marks]",
      "For the following list: [38, 27, 43, 3, 9, 82, 10], show ALL steps for:\n(a) Bubble Sort\n(b) Insertion Sort\nState the time complexity of each. [10 marks]",
      "Construct a Binary Search Tree (BST) by inserting in order: 50, 30, 70, 20, 40, 60, 80, 10, 25. Perform in-order traversal and search for the node with value 25, showing the path. [8 marks]",
    ],
    sectionB: [
      "A. Implement a singly linked list in C++ with operations: insert at head, insert at tail, delete a node by value, search, and print. Write the complete code with a demonstration in main().\nB. Compare linked lists with arrays in terms of memory allocation, access time, insertion, and deletion. When would you choose each? [20 marks]",
      "A. Write a complete implementation of a Queue using two Stacks. Show that enqueue is O(1) and dequeue is amortised O(1). Give an example trace.\nB. Explain and implement the following graph representations: Adjacency Matrix and Adjacency List. Compare their space and time complexity for different operations. [20 marks]",
      "A. Implement Merge Sort in C++ and trace it on: [64, 25, 12, 22, 11]. Prove its O(n log n) time complexity.\nB. Implement Binary Search on a sorted array. Trace the search for target = 22 in: [5, 10, 15, 20, 22, 30, 35]. How does it compare to Linear Search? [20 marks]",
      "A. Implement Dijkstra's shortest path algorithm. Apply it to find the shortest path from vertex A to all others in a graph with 5 vertices and edge weights given in a table.\nB. Explain hash tables. Describe collision resolution by (i) chaining and (ii) open addressing. Implement a simple hash table in C++ with insert and search. [20 marks]",
      "A. Explain AVL trees. Starting from an empty tree, insert the keys 10, 20, 30, 40, 50, 25. Show all rotations performed to maintain balance.\nB. Define a heap. Build a max-heap from the array [4, 10, 3, 5, 1, 12, 8]. Show the heap after each insertion and perform Heap Sort. [20 marks]",
    ],
  },

  "CSC 311": {
    sectionATitle: "SECTION A (40 Marks) — Answer ALL Questions",
    sectionBTitle: "SECTION B (60 Marks) — Answer any THREE Questions",
    sectionA: [
      "Define the following terms:\n(a) Entity, Attribute, Relationship in ER modelling\n(b) Primary key, Foreign key, Candidate key\n(c) Difference between DDL and DML [10 marks]",
      "Given a relation STUDENT(MatricNo, Name, Level, DeptCode) and DEPT(DeptCode, DeptName, HOD):\n(a) Write SQL to create both tables with appropriate constraints\n(b) Insert 3 student records\n(c) Display all 300L students in alphabetical order [12 marks]",
      "Normalise the following relation to 3NF, showing all steps (1NF → 2NF → 3NF):\nORDER(OrderID, CustomerName, CustomerAddress, ProductID, ProductName, ProductPrice, Qty, TotalCost) [10 marks]",
      "Write SQL queries for the following:\n(a) Find the names of all students whose GPA is above 4.0\n(b) Count students in each department\n(c) Find departments that have more than 50 students [8 marks]",
    ],
    sectionB: [
      "A. Draw a complete Entity-Relationship diagram for a University Database that manages: Students, Courses, Lecturers, Departments, and Registrations. Identify all entities, attributes, relationships, and cardinalities.\nB. Convert your ER diagram to a relational schema showing all tables, primary keys, and foreign keys. [20 marks]",
      "A. Explain the ACID properties of transactions with examples. Why is each property important?\nB. Describe concurrency control problems (lost update, dirty read, unrepeatable read). Explain how two-phase locking (2PL) prevents these. Give an example with two concurrent transactions. [20 marks]",
      "A. Explain query optimisation in DBMS. How does a query processor use query trees and relational algebra to optimise a query? Give an example.\nB. Write a relational algebra expression equivalent to:\n  SELECT s.Name, c.CourseName FROM Student s JOIN Registration r ON s.MatricNo = r.MatricNo JOIN Course c ON r.CourseID = c.CourseID WHERE c.Credits = 3; [20 marks]",
      "A. Compare the three database models: Hierarchical, Network, and Relational. Which is most widely used today and why?\nB. Explain NoSQL databases. Compare document stores (MongoDB), key-value stores (Redis), and column stores (Cassandra). When would you use each instead of a relational DBMS? [20 marks]",
      "A. Describe the different types of database recovery techniques: deferred update, immediate update, shadow paging, and checkpointing.\nB. A bank database has accounts with balances. Write SQL transactions for: (i) transferring ₦50,000 from Account A to Account B atomically, (ii) generating a report of all accounts with balance below ₦10,000. Include error handling. [20 marks]",
    ],
  },

  "CSC 302": {
    sectionATitle: "SECTION A (40 Marks) — Answer ALL Questions",
    sectionBTitle: "SECTION B (60 Marks) — Answer any THREE Questions",
    sectionA: [
      "Explain the following assembly language concepts:\n(a) Registers in x86 architecture (AX, BX, CX, DX, SP, BP, SI, DI)\n(b) Difference between MOV, ADD, SUB, and MUL instructions\n(c) The role of the stack in function calls [12 marks]",
      "Write an assembly language program (x86) to:\n(a) Accept two integers from the user\n(b) Compute their sum, difference, and product\n(c) Display the results on screen [12 marks]",
      "Explain the following system calls in Unix/Linux:\n(a) fork(), exec(), wait(), exit()\n(b) open(), read(), write(), close()\nGive an example of each. [10 marks]",
      "What is a linker and a loader? Explain the difference between static and dynamic linking with examples. [6 marks]",
    ],
    sectionB: [
      "A. Explain the compilation process: preprocessing, compilation, assembly, and linking. What does each stage produce?\nB. Write a C program that uses POSIX system calls to: create a child process using fork(), have the child execute 'ls -l' using execvp(), and have the parent wait for the child to finish. [20 marks]",
      "A. Explain inter-process communication (IPC) mechanisms: pipes, message queues, shared memory, and semaphores. Compare their performance and use cases.\nB. Write a C program implementing a producer-consumer problem using shared memory and semaphores. [20 marks]",
      "A. Describe the x86 memory model: segmentation (code, data, stack segments). How does segmented addressing differ from flat memory model?\nB. Explain buffer overflow vulnerabilities. Write a vulnerable C program and show how a stack-based buffer overflow works. How can it be prevented? [20 marks]",
      "A. Explain macros and macro expansion in assemblers. What is the difference between macros and procedures?\nB. Write a macro-based assembly program that implements a bubble sort on an array of 5 integers. Show the macro definition and expansion. [20 marks]",
      "A. Explain device drivers: structure, major/minor numbers, and how the OS communicates with hardware through drivers.\nB. Write a simple character device driver in Linux that implements open, read, write, and close operations. Explain each function. [20 marks]",
    ],
  },

  "CSC 312": {
    sectionATitle: "SECTION A (40 Marks) — Answer ALL Questions",
    sectionBTitle: "SECTION B (60 Marks) — Answer any THREE Questions",
    sectionA: [
      "Compare the following software process models with one advantage and one disadvantage each:\n(a) Waterfall Model\n(b) Spiral Model\n(c) Agile/Scrum\n(d) Incremental Model [12 marks]",
      "Draw a Use Case Diagram for an ATM system showing: customer, bank server, and at least 5 use cases including relationships (include/extend). [10 marks]",
      "Define software requirements. Distinguish between:\n(a) Functional and Non-functional requirements\n(b) User requirements and System requirements\nGive two examples of each for a hospital management system. [10 marks]",
      "Explain the following software quality metrics:\n(a) Cyclomatic complexity\n(b) Lines of Code (LOC)\n(c) Defect density\n(d) Mean Time Between Failure (MTBF) [8 marks]",
    ],
    sectionB: [
      "A. Draw a complete Class Diagram for a Library Management System showing at least 5 classes with attributes, methods, and relationships (inheritance, aggregation, association).\nB. Explain software testing levels: unit testing, integration testing, system testing, and acceptance testing. Write 5 test cases for a login function. [20 marks]",
      "A. Explain the Software Development Life Cycle (SDLC). For each phase, describe the activities, inputs, and outputs.\nB. A software project has 30 function points, with 60% of the code being new. Using COCOMO Basic Model, estimate the effort (person-months) and development time if it is a semi-detached project. [20 marks]",
      "A. Draw a Sequence Diagram and Collaboration Diagram for the scenario: \"A student logs into the university portal and registers for a course.\"\nB. Explain the concept of refactoring. Describe 5 code smells and the refactoring technique to fix each one. [20 marks]",
      "A. What is software configuration management (SCM)? Explain version control, change management, and release management. Compare Git and SVN.\nB. Explain risk management in software projects. Identify 5 common software project risks and describe a mitigation strategy for each. [20 marks]",
      "A. Explain design patterns. Describe the following patterns with UML and a code example: (i) Singleton (ii) Observer (iii) Factory Method.\nB. Describe software maintenance types: corrective, adaptive, perfective, and preventive. Discuss the challenges of maintaining legacy systems. [20 marks]",
    ],
  },

  "CSC 401": {
    sectionATitle: "SECTION A (40 Marks) — Answer ALL Questions",
    sectionBTitle: "SECTION B (60 Marks) — Answer any THREE Questions",
    sectionA: [
      "Define an Operating System. Describe the following OS types with examples:\n(a) Batch OS  (b) Time-sharing OS  (c) Real-time OS  (d) Distributed OS [10 marks]",
      "Explain the following CPU scheduling algorithms and compute average waiting time for process burst times [P1=6, P2=8, P3=2, P4=4] arriving at time 0:\n(a) FCFS  (b) SJF (non-preemptive)  (c) Round Robin (quantum = 2) [14 marks]",
      "Explain the following memory management concepts:\n(a) Internal and external fragmentation\n(b) Compaction and Swapping\n(c) How paging eliminates external fragmentation [10 marks]",
      "Describe deadlock. State the four Coffman conditions for deadlock. How does the Banker's Algorithm prevent deadlock? [6 marks]",
    ],
    sectionB: [
      "A. Explain the concept of process vs thread. Describe the states in the process state diagram and the transitions between states.\nB. Write pseudo-code for the Peterson's solution to the critical section problem for two processes. Prove it satisfies mutual exclusion, progress, and bounded waiting. [20 marks]",
      "A. Compare the following page replacement algorithms and compute page faults for reference string [7,0,1,2,0,3,0,4,2,3,0,3,2] with 3 frames:\n  (i) FIFO  (ii) LRU  (iii) Optimal\nB. Explain thrashing. What causes it and how can the working set model prevent it? [20 marks]",
      "A. Explain the Dining Philosophers problem. Present and analyse a solution using semaphores. Why might it still deadlock and how can this be fixed?\nB. Describe the difference between a monolithic kernel, microkernel, and hybrid kernel. Give an example OS for each. [20 marks]",
      "A. Describe file system structures. Explain inode-based file organisation in Unix/Linux. How are files stored and accessed through inodes?\nB. Describe disk scheduling algorithms: FCFS, SSTF, SCAN, and C-SCAN. For the request queue [98, 183, 37, 122, 14, 124, 65, 67] with head at 53, compute total head movement for SCAN. [20 marks]",
      "A. Explain virtual memory. Describe the Translation Lookaside Buffer (TLB) and its role in speeding up paged memory access.\nB. Compare Linux and Windows NT kernel architectures. Discuss process management, memory management, and file systems in both. [20 marks]",
    ],
  },

  "CSC 411": {
    sectionATitle: "SECTION A (40 Marks) — Answer ALL Questions",
    sectionBTitle: "SECTION B (60 Marks) — Answer any THREE Questions",
    sectionA: [
      "Define Artificial Intelligence. Describe the following AI approaches with examples:\n(a) Symbolic AI  (b) Connectionist AI  (c) Evolutionary AI [10 marks]",
      "For the search problem represented by the tree below (Root=A, children of A: B(g=2),C(g=3); children of B: D(g=4,h=1),E(g=5,h=2); children of C: F(g=6,h=0)):\n(a) Apply BFS — list nodes visited in order\n(b) Apply DFS — list nodes visited in order\n(c) Apply A* — show f, g, h values for each node expanded [14 marks]",
      "Explain the following knowledge representation methods:\n(a) Propositional logic vs First-Order Logic\n(b) Semantic networks\n(c) Production rules (if-then rules)\nGive an example of each representing the fact: \"All Computer Science students study algorithms\" [10 marks]",
      "What is a heuristic function? Distinguish between admissible and consistent heuristics. Why does A* with an admissible heuristic always find the optimal path? [6 marks]",
    ],
    sectionB: [
      "A. Explain the minimax algorithm for game trees. Apply it to a tic-tac-toe game tree of depth 2. How does alpha-beta pruning improve the minimax algorithm?\nB. Define the 8-Queens problem. Formulate it as a Constraint Satisfaction Problem (CSP) and describe how backtracking search solves it. [20 marks]",
      "A. Describe the components of an expert system: knowledge base, inference engine, and user interface. Build a simple rule-based expert system for diagnosing 3 network connectivity problems.\nB. Explain resolution refutation in propositional logic. Convert to CNF and prove using resolution that: if \"All humans are mortal\" and \"Socrates is human\", then \"Socrates is mortal\". [20 marks]",
      "A. Explain Bayesian Networks. Given P(Fever), P(Cough), P(COVID|Fever,Cough), P(Flu|Fever,Cough) — construct a Bayesian network and compute P(COVID | Fever=T, Cough=T) using given probabilities.\nB. Describe the forward and backward chaining inference methods. Give an example of each with a medical diagnosis knowledge base. [20 marks]",
      "A. Explain genetic algorithms in detail: encoding, selection, crossover, mutation, and fitness function. Apply a genetic algorithm to maximise f(x) = x² for x ∈ [0, 31] using 4-bit encoding.\nB. What is natural language processing (NLP)? Describe tokenisation, POS tagging, parsing, and sentiment analysis. Give an example pipeline for classifying a product review. [20 marks]",
      "A. Describe reinforcement learning. Explain the agent-environment interaction, reward signal, policy, and Q-learning algorithm.\nB. Explain planning in AI. Describe the STRIPS representation and the means-ends analysis approach. Apply STRIPS to the block world problem with initial state {On(A,B), On(B,Table)} and goal state {On(B,A)}. [20 marks]",
    ],
  },

  "CSC 402": {
    sectionATitle: "SECTION A (40 Marks) — Answer ALL Questions",
    sectionBTitle: "SECTION B (60 Marks) — Answer any THREE Questions",
    sectionA: [
      "Describe the OSI model. State the function of each of the 7 layers and give an example protocol at each layer. [10 marks]",
      "Explain the following:\n(a) TCP vs UDP — give two use cases for each\n(b) The TCP 3-way handshake (SYN, SYN-ACK, ACK)\n(c) TCP connection termination (4-way handshake) [12 marks]",
      "Given the IP address 192.168.10.0/26:\n(a) Find the subnet mask in dotted decimal\n(b) How many usable host addresses are available?\n(c) Find the broadcast address\n(d) Divide this network into 4 equal subnets and list the network address of each [12 marks]",
      "Explain the following routing protocols:\n(a) RIP (Routing Information Protocol)\n(b) OSPF (Open Shortest Path First)\n(c) BGP (Border Gateway Protocol)\nWhich layer does each operate at? [6 marks]",
    ],
    sectionB: [
      "A. Explain the difference between circuit switching and packet switching. Which does the internet use and why?\nB. Explain error detection and correction. Describe CRC computation with the message 10110011 and generator polynomial 1101. Verify the received frame 10110011110. [20 marks]",
      "A. Describe the following MAC sublayer protocols: CSMA/CD (Ethernet), CSMA/CA (WiFi). Explain why CSMA/CD cannot be used in wireless networks.\nB. Explain NAT (Network Address Translation). A company has the private network 10.0.0.0/8 and one public IP. Draw a diagram showing how NAT translates addresses for internet access. [20 marks]",
      "A. Explain DNS in detail: hierarchy (root, TLD, authoritative servers), query resolution (recursive vs iterative), and DNS caching.\nB. Describe the HTTP protocol. Compare HTTP/1.1, HTTP/2, and HTTP/3. Explain persistent connections, pipelining, and multiplexing. [20 marks]",
      "A. Explain network security threats: man-in-the-middle, DDoS, SQL injection, phishing, and ARP spoofing. Describe a mitigation for each.\nB. Describe symmetric and asymmetric encryption. Explain how TLS/HTTPS uses both to secure web communication. Show the TLS handshake steps. [20 marks]",
      "A. Explain wireless networking standards: 802.11a/b/g/n/ac/ax. Compare frequencies, speeds, and ranges. What is the role of SSID, BSSID, and channels?\nB. Describe software-defined networking (SDN). How does it differ from traditional networking? Explain the control plane, data plane, and northbound/southbound APIs. [20 marks]",
    ],
  },

  "CSC 412": {
    sectionATitle: "SECTION A (40 Marks) — Answer ALL Questions",
    sectionBTitle: "SECTION B (60 Marks) — Answer any THREE Questions",
    sectionA: [
      "Define the following phases of compilation:\n(a) Lexical Analysis  (b) Syntax Analysis  (c) Semantic Analysis\n(d) Code Generation  (e) Code Optimisation\nWhat is the output of each phase? [10 marks]",
      "Write regular expressions for:\n(a) Identifiers starting with a letter, followed by letters or digits\n(b) Floating point numbers (e.g., 3.14, -0.5)\n(c) C-style comments (/* ... */)\nFor (a), also draw the corresponding NFA and convert to DFA [14 marks]",
      "Parse the expression: 3 + 4 * 2 − 1 using the following grammar:\nE → E + T | E − T | T\nT → T * F | F\nF → num\n(a) Show the parse tree\n(b) Show leftmost and rightmost derivations [10 marks]",
      "Explain the difference between:\n(a) LL(1) and LR(1) parsers\n(b) Shift-reduce conflicts and reduce-reduce conflicts\n(c) Left recursion and why it is problematic for LL parsers [6 marks]",
    ],
    sectionB: [
      "A. Build a lexer (token recogniser) for a simple language with tokens: keywords (if, else, while), identifiers, integers, and operators (+, −, *, /, =, ==). Show the transition diagram.\nB. Implement the lexer as a finite automaton. Trace it on the input: \"if (x == 5) y = x + 1;\" listing all tokens produced. [20 marks]",
      "A. Construct the FIRST and FOLLOW sets for the grammar:\n  S → aABb | ε\n  A → c | ε\n  B → d | ε\nBuild the LL(1) parsing table and parse the string \"acb\".\nB. Explain recursive descent parsing. Write a recursive descent parser for the grammar E → T ((+|−) T)*, T → F ((*|/) F)*, F → num | (E). [20 marks]",
      "A. Explain SLR, LALR, and Canonical LR parsing. What are the differences in power and complexity?\nB. Construct an SLR(1) parsing table for the grammar:\n  E → E + T | T\n  T → T * F | F\n  F → (E) | id\nTrace the parsing of the input: id + id * id [20 marks]",
      "A. Explain the different types of intermediate representations: three-address code (TAC), abstract syntax trees (AST), and quadruples/triples. Generate TAC for: a = b * c + b * d\nB. Describe the following code optimisation techniques: constant folding, common subexpression elimination, loop invariant code motion, and dead code elimination. Apply each to a sample code fragment. [20 marks]",
      "A. Explain symbol table organisation in a compiler. What information is stored? Describe hashing and scope management.\nB. Describe run-time environments: stack frames (activation records), heap allocation, parameter passing (by value, by reference, by name). Draw the stack for the following recursive factorial call: fact(3). [20 marks]",
    ],
  },

  "CSC 501": {
    sectionATitle: "SECTION A (40 Marks) — Answer ALL Questions",
    sectionBTitle: "SECTION B (60 Marks) — Answer any THREE Questions",
    sectionA: [
      "Compare microservices architecture with monolithic architecture. Describe 4 benefits and 3 challenges of each. [12 marks]",
      "Explain the following advanced design patterns:\n(a) CQRS (Command Query Responsibility Segregation)\n(b) Event Sourcing\n(c) Circuit Breaker pattern\n(d) Saga pattern for distributed transactions [12 marks]",
      "Describe the principles of Continuous Integration/Continuous Deployment (CI/CD). Draw a pipeline from code commit to production deployment showing all stages. [10 marks]",
      "Define software architecture. Compare REST, GraphQL, and gRPC API styles. When would you use each? [6 marks]",
    ],
    sectionB: [
      "A. You are tasked with designing a ride-sharing platform (like Uber). Design the system architecture showing: services, databases, message queues, load balancers, and CDN. Justify each architectural decision.\nB. Explain the CAP theorem. How does it influence design decisions in distributed systems? Give examples of systems that prioritise CP vs AP. [20 marks]",
      "A. Describe Domain-Driven Design (DDD). Explain bounded contexts, aggregates, entities, value objects, and domain events.\nB. Refactor the following poorly designed class following SOLID principles:\n  class OrderProcessor { processOrder(), validatePayment(), sendEmail(), generatePDF(), saveToDatabase() }\nShow the refactored design with UML. [20 marks]",
      "A. Describe containerisation with Docker and orchestration with Kubernetes. Explain pods, services, deployments, and ingress controllers.\nB. Explain software metrics for quality: McCabe's complexity, Halstead metrics, coupling, cohesion. Analyse a provided 50-line function and compute these metrics. [20 marks]",
      "A. Describe DevSecOps. How is security integrated into the software development pipeline? List 5 security practices and tools.\nB. Explain technical debt: how it accumulates, its cost, and strategies to manage it (refactoring, strangler fig pattern, rewriting). Give a real-world example. [20 marks]",
      "A. Design a system for processing 1 million user events per second. Describe the architecture using event streaming (Kafka), distributed databases, and caching (Redis).\nB. Explain API gateway patterns, rate limiting, authentication (OAuth2/JWT), and API versioning strategies. Design an API gateway for a multi-tenant SaaS application. [20 marks]",
    ],
  },

  "CSC 511": {
    sectionATitle: "SECTION A (40 Marks) — Answer ALL Questions",
    sectionBTitle: "SECTION B (60 Marks) — Answer any THREE Questions",
    sectionA: [
      "Given the dataset: x = [1, 2, 3, 4, 5], y = [2, 4, 5, 4, 5]:\n(a) Compute the linear regression line y = mx + b using the least squares formula\n(b) Compute the Mean Squared Error (MSE) and R² score\n(c) Predict y when x = 6 [12 marks]",
      "Explain the following:\n(a) Overfitting and underfitting — how to detect and prevent each\n(b) Bias-variance tradeoff\n(c) Cross-validation — what is k-fold cross-validation and why is it used? [12 marks]",
      "Apply the k-Nearest Neighbours (k-NN) algorithm (k = 3) to classify a new point P(5, 4) given the training data:\n  A(1,2): class 0, B(2,3): class 0, C(4,5): class 1, D(5,6): class 1, E(6,7): class 1, F(3,1): class 0\nShow all distance calculations and the voting result. [10 marks]",
      "Explain the following neural network concepts:\n(a) Activation functions: sigmoid, ReLU, tanh — compare their advantages\n(b) Backpropagation algorithm — explain the chain rule in context\n(c) Learning rate — effect of too high vs too low [6 marks]",
    ],
    sectionB: [
      "A. Derive the weight update rule for a single perceptron using the perceptron learning rule. Train a perceptron on the AND gate truth table (4 examples) starting with weights w₁=0, w₂=0, bias=0, learning rate=1. Show all updates.\nB. Describe the architecture of a Convolutional Neural Network (CNN). Explain convolutional layers, pooling layers, and fully connected layers. How are CNNs used in image classification? [20 marks]",
      "A. Explain the Decision Tree algorithm. Using information gain (ID3), build a decision tree for the following dataset about playing tennis:\n  Outlook(Sunny/Overcast/Rain), Temperature(Hot/Mild/Cool), Humidity(High/Normal), Wind(Weak/Strong), Play(Yes/No) — [4 examples: Sunny,Hot,High,Weak,No; Overcast,Hot,High,Weak,Yes; Rain,Mild,High,Weak,Yes; Sunny,Cool,Normal,Weak,Yes]\nB. Compare Random Forests and Gradient Boosting. What is ensemble learning and why does it reduce variance? [20 marks]",
      "A. Explain Support Vector Machines (SVM). Describe the concept of maximum margin hyperplane, support vectors, and kernel tricks (RBF, polynomial).\nB. Derive the Naïve Bayes classifier and apply it to classify the email \"buy now free offer\" as spam or not, given:\n  P(spam)=0.4, P(ham)=0.6\n  P(buy|spam)=0.8, P(now|spam)=0.7, P(free|spam)=0.9, P(offer|spam)=0.6\n  P(buy|ham)=0.1, P(now|ham)=0.2, P(free|ham)=0.1, P(offer|ham)=0.1 [20 marks]",
      "A. Describe the k-Means clustering algorithm. Apply k-means (k=2) to the points {(1,1),(2,1),(4,3),(5,4),(1,2),(2,2)} starting with centroids C1=(1,1), C2=(5,4). Show 2 complete iterations.\nB. Explain Principal Component Analysis (PCA). How does it reduce dimensionality? Describe the eigenvalue decomposition approach and when PCA should be applied. [20 marks]",
      "A. Explain Recurrent Neural Networks (RNNs) and the vanishing gradient problem. How do LSTMs solve this? Describe LSTM architecture (forget gate, input gate, output gate).\nB. Describe the machine learning pipeline: data collection, preprocessing, feature engineering, model selection, training, evaluation, and deployment. What is MLOps and why is it important? [20 marks]",
    ],
  },

  "CSC 502": {
    sectionATitle: "SECTION A (40 Marks) — Answer ALL Questions",
    sectionBTitle: "SECTION B (60 Marks) — Answer any THREE Questions",
    sectionA: [
      "Define the CIA triad. Give one real-world attack example that violates each property:\n(a) Confidentiality  (b) Integrity  (c) Availability [10 marks]",
      "Explain the following cryptographic concepts:\n(a) Symmetric vs Asymmetric encryption — give one algorithm example each\n(b) RSA algorithm — explain key generation, encryption, and decryption with a small example (p=3, q=11)\n(c) SHA-256 — purpose and properties [14 marks]",
      "Describe the following attacks:\n(a) SQL Injection — give an example and prevention\n(b) Cross-Site Scripting (XSS) — stored vs reflected\n(c) Man-in-the-Middle (MITM) — how TLS prevents it\n(d) Buffer Overflow — how ASLR mitigates it [10 marks]",
      "What is PKI (Public Key Infrastructure)? Explain digital certificates, Certificate Authorities (CA), and the certificate chain of trust. [6 marks]",
    ],
    sectionB: [
      "A. Explain the process of penetration testing: reconnaissance, scanning, exploitation, post-exploitation, and reporting. What tools are used at each stage (Nmap, Metasploit, Wireshark)?\nB. Describe network security controls: firewalls (packet filtering, stateful, WAF), IDS vs IPS, DMZ architecture. Draw a secure enterprise network diagram. [20 marks]",
      "A. Explain the Diffie-Hellman key exchange protocol. Show a complete example with p=23, g=5, private keys a=6, b=15. Why is it vulnerable to MITM and how does authentication fix this?\nB. Describe block cipher modes of operation: ECB, CBC, CTR, GCM. What are the security implications of each? Why should ECB never be used? [20 marks]",
      "A. Explain OWASP Top 10 vulnerabilities (2021). For any 5, describe the vulnerability, a real-world example, and prevention.\nB. Describe malware categories: virus, worm, trojan, ransomware, spyware, rootkit. Explain how each propagates and how antivirus/EDR solutions detect them. [20 marks]",
      "A. Explain Public Key Infrastructure (PKI). Describe how HTTPS/TLS uses PKI, symmetric encryption, and hashing together to provide secure communication.\nB. What is steganography? Describe LSB (Least Significant Bit) steganography in images. How can it be detected? Compare with cryptography. [20 marks]",
      "A. Describe access control models: DAC, MAC, RBAC, ABAC. Which is most appropriate for a hospital system and why? Explain the principle of least privilege.\nB. Explain incident response: preparation, identification, containment, eradication, recovery, and lessons learned. Design an incident response plan for a university that has been hit with ransomware. [20 marks]",
    ],
  },

  "CSC 512": {
    sectionATitle: "SECTION A (40 Marks) — Answer ALL Questions",
    sectionBTitle: "SECTION B (60 Marks) — Answer any THREE Questions",
    sectionA: [
      "Define a distributed system. State FIVE key characteristics and describe TWO challenges unique to distributed systems that do not exist in centralised systems. [10 marks]",
      "Explain the following:\n(a) RPC (Remote Procedure Call) vs REST vs gRPC — compare communication styles\n(b) Synchronous vs asynchronous communication in distributed systems\n(c) Message queues — role and examples (Kafka, RabbitMQ) [12 marks]",
      "Describe the CAP theorem with a clear diagram. Give an example of a real distributed system for each of the three possible trade-offs (CA, CP, AP). [10 marks]",
      "Explain the Two-Phase Commit (2PC) protocol for distributed transactions. What is the coordinator failure problem and how does 3PC attempt to solve it? [8 marks]",
    ],
    sectionB: [
      "A. Explain distributed consensus and the Paxos algorithm. Describe the roles of proposers, acceptors, and learners. Trace Paxos for 3 acceptors reaching agreement on value v.\nB. Describe the Raft consensus algorithm. How does it handle leader election and log replication? Compare Raft and Paxos in terms of understandability and correctness. [20 marks]",
      "A. Explain the MapReduce programming model. Describe map and reduce phases with a word count example on a 3-node cluster.\nB. Describe distributed file systems: HDFS (Hadoop), GFS (Google File System). Explain data replication, block placement, and fault tolerance. How does HDFS handle namenode failure? [20 marks]",
      "A. Explain the consistent hashing algorithm. How does it solve the problem of dynamic node addition/removal in distributed hash tables (DHT)? Give an example with 4 nodes.\nB. Describe microservices communication patterns: synchronous (REST/gRPC), asynchronous (message queues), service mesh (Istio). What are the trade-offs? [20 marks]",
      "A. Explain distributed replication strategies: primary-backup, multi-primary, leaderless (Dynamo-style). What are the trade-offs in consistency, availability, and performance?\nB. Describe the saga pattern for distributed transactions. Compare choreography-based and orchestration-based sagas. Implement a saga for a hotel booking system with payment and room reservation services. [20 marks]",
      "A. Describe load balancing algorithms: round-robin, least connections, IP hash, consistent hashing. How do distributed load balancers themselves achieve high availability?\nB. Explain observability in distributed systems: metrics, logging, and tracing. Describe the role of tools like Prometheus, Grafana, Elasticsearch, and Jaeger in monitoring microservices. [20 marks]",
    ],
  },
};

// ── Build PDF with real questions ─────────────────────────────────────────────
function buildPDF(paper) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    const doc = new PDFDoc({ size: "A4", margin: 60, info: { Title: `${paper.course} ${paper.type}` } });

    doc.on("data",  c => chunks.push(c));
    doc.on("end",   ()  => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);

    const BLUE = "#0D47A1";
    const GRAY = "#555555";
    const W    = doc.page.width - 120;

    // ── Header band ────────────────────────────────────────────────────────────
    doc.rect(0, 0, doc.page.width, 120).fill(BLUE);
    doc.fillColor("#fff")
       .font("Helvetica-Bold").fontSize(17)
       .text("UNIVERSITY OF BENIN", 60, 20, { width: W, align: "center" });
    doc.font("Helvetica").fontSize(11)
       .text(`Department of Computer Science — ${paper.department || "Computer Science"}`, 60, 44, { width: W, align: "center" });
    doc.font("Helvetica-Bold").fontSize(14)
       .text(`${paper.course} — ${paper.title}`, 60, 66, { width: W, align: "center" });
    doc.font("Helvetica").fontSize(10)
       .text(`${paper.level}  ·  ${paper.session}  ·  ${paper.semester} Semester  ·  ${paper.type}`, 60, 94, { width: W, align: "center" });

    // ── Meta row ───────────────────────────────────────────────────────────────
    doc.y = 138;
    doc.fillColor(GRAY).font("Helvetica-Bold").fontSize(10)
       .text("Time Allowed: 3 Hours", 60, 138);
    doc.text("Total Marks: 100", 60, 138, { width: W, align: "right" });
    doc.moveDown(0.3);
    doc.moveTo(60, doc.y).lineTo(doc.page.width - 60, doc.y).strokeColor("#cccccc").lineWidth(1).stroke();
    doc.moveDown(0.5);

    // ── Instructions ──────────────────────────────────────────────────────────
    doc.fillColor(BLUE).font("Helvetica-Bold").fontSize(11).text("INSTRUCTIONS");
    doc.fillColor("#222").font("Helvetica").fontSize(10).moveDown(0.2)
       .list([
         "Answer ALL questions in Section A.",
         "Answer any THREE (3) questions in Section B.",
         "Write clearly and show all workings where applicable.",
         "Mobile phones and unauthorised materials are NOT allowed.",
         "Total time: 3 hours. Marks are indicated beside each question.",
       ], { bulletRadius: 2, textIndent: 10, lineGap: 3 });
    doc.moveDown(0.6);
    doc.moveTo(60, doc.y).lineTo(doc.page.width - 60, doc.y).strokeColor("#cccccc").lineWidth(1).stroke();
    doc.moveDown(0.7);

    // ── Get questions for this course ─────────────────────────────────────────
    const qbank = QUESTION_BANK[paper.course] || null;
    const secATitle = qbank ? qbank.sectionATitle : "SECTION A  (40 Marks) — Answer ALL Questions";
    const secBTitle = qbank ? qbank.sectionBTitle : "SECTION B  (60 Marks) — Answer any THREE Questions";
    const secA = qbank ? qbank.sectionA : [
      `Explain the fundamental principles of ${paper.course}. [10 marks]`,
      `Describe the key concepts studied in ${paper.course} with examples. [10 marks]`,
      `State and explain FOUR important theorems or algorithms in ${paper.course}. [10 marks]`,
      `With a diagram, describe the main architecture or model in ${paper.course}. [10 marks]`,
    ];
    const secB = qbank ? qbank.sectionB : [
      `Provide a comprehensive analysis of the core subject matter in ${paper.course}. [20 marks]`,
      `Compare and contrast two major approaches studied in ${paper.course}. [20 marks]`,
      `Design a detailed solution to a real problem using concepts from ${paper.course}. [20 marks]`,
      `Critically evaluate recent developments and emerging trends in ${paper.course}. [20 marks]`,
      `Write a technical report on a real-world case study related to ${paper.course}. [20 marks]`,
    ];

    // ── Section A ─────────────────────────────────────────────────────────────
    doc.fillColor(BLUE).font("Helvetica-Bold").fontSize(12).text(secATitle);
    doc.moveDown(0.5);
    secA.forEach((q, i) => {
      // Check if we're near the bottom of the page — add a page if needed
      if (doc.y > doc.page.height - 120) doc.addPage();
      doc.fillColor("#111").font("Helvetica-Bold").fontSize(10)
         .text(`${i + 1}.`, 60, doc.y, { continued: true, width: 20 });
      doc.font("Helvetica").fontSize(10)
         .text("  " + q, { lineGap: 3, paragraphGap: 2 });
      doc.moveDown(0.8);
    });

    doc.moveDown(0.3);
    if (doc.y > doc.page.height - 80) doc.addPage();
    doc.moveTo(60, doc.y).lineTo(doc.page.width - 60, doc.y).strokeColor("#cccccc").lineWidth(1).stroke();
    doc.moveDown(0.7);

    // ── Section B ─────────────────────────────────────────────────────────────
    doc.fillColor(BLUE).font("Helvetica-Bold").fontSize(12).text(secBTitle);
    doc.moveDown(0.5);
    secB.forEach((q, i) => {
      if (doc.y > doc.page.height - 120) doc.addPage();
      doc.fillColor("#111").font("Helvetica-Bold").fontSize(10)
         .text(`${i + secA.length + 1}.`, 60, doc.y, { continued: true, width: 20 });
      doc.font("Helvetica").fontSize(10)
         .text("  " + q, { lineGap: 3, paragraphGap: 2 });
      doc.moveDown(0.9);
    });

    // ── Footer ────────────────────────────────────────────────────────────────
    doc.fontSize(8).fillColor(GRAY)
       .text("UNIBEN ExamArchive  ·  Department of Computer Science", 60, doc.page.height - 45, { width: W, align: "center" });

    doc.end();
  });
}

// ── Papers to seed ────────────────────────────────────────────────────────────
const PAPERS = [
  // 100L
  { course:"GST 111", title:"Communication in English",              level:"100L", type:"Exam", semester:"1st", session:"2023/2024" },
  { course:"GST 111", title:"Communication in English",              level:"100L", type:"Test", semester:"1st", session:"2023/2024" },
  { course:"MTH 101", title:"Elementary Mathematics I",              level:"100L", type:"Exam", semester:"1st", session:"2023/2024" },
  { course:"MTH 101", title:"Elementary Mathematics I",              level:"100L", type:"Test", semester:"1st", session:"2023/2024" },
  { course:"GST 111", title:"Communication in English",              level:"100L", type:"Exam", semester:"1st", session:"2022/2023" },
  { course:"MTH 102", title:"Elementary Mathematics II",             level:"100L", type:"Exam", semester:"2nd", session:"2022/2023" },
  // 200L
  { course:"CSC 201", title:"Introduction to Computer Programming",  level:"200L", type:"Exam", semester:"1st", session:"2023/2024" },
  { course:"CSC 201", title:"Introduction to Computer Programming",  level:"200L", type:"Test", semester:"1st", session:"2023/2024" },
  { course:"CSC 202", title:"Discrete Mathematics",                  level:"200L", type:"Exam", semester:"1st", session:"2023/2024" },
  { course:"CSC 202", title:"Discrete Mathematics",                  level:"200L", type:"Test", semester:"1st", session:"2023/2024" },
  { course:"CSC 211", title:"Computer Architecture & Organisation",  level:"200L", type:"Exam", semester:"2nd", session:"2022/2023" },
  { course:"CSC 201", title:"Introduction to Computer Programming",  level:"200L", type:"Exam", semester:"1st", session:"2022/2023" },
  // 300L
  { course:"CSC 301", title:"Data Structures & Algorithms",          level:"300L", type:"Exam", semester:"1st", session:"2023/2024" },
  { course:"CSC 301", title:"Data Structures & Algorithms",          level:"300L", type:"Test", semester:"1st", session:"2023/2024" },
  { course:"CSC 311", title:"Database Management Systems",           level:"300L", type:"Exam", semester:"2nd", session:"2023/2024" },
  { course:"CSC 311", title:"Database Management Systems",           level:"300L", type:"Test", semester:"2nd", session:"2023/2024" },
  { course:"CSC 302", title:"Systems Programming",                   level:"300L", type:"Exam", semester:"1st", session:"2022/2023" },
  { course:"CSC 312", title:"Software Engineering I",                level:"300L", type:"Exam", semester:"2nd", session:"2022/2023" },
  // 400L
  { course:"CSC 401", title:"Operating Systems",                     level:"400L", type:"Exam", semester:"1st", session:"2023/2024" },
  { course:"CSC 401", title:"Operating Systems",                     level:"400L", type:"Test", semester:"1st", session:"2023/2024" },
  { course:"CSC 411", title:"Artificial Intelligence",               level:"400L", type:"Exam", semester:"2nd", session:"2023/2024" },
  { course:"CSC 411", title:"Artificial Intelligence",               level:"400L", type:"Test", semester:"2nd", session:"2023/2024" },
  { course:"CSC 402", title:"Computer Networks",                     level:"400L", type:"Exam", semester:"1st", session:"2022/2023" },
  { course:"CSC 412", title:"Compiler Design",                       level:"400L", type:"Exam", semester:"2nd", session:"2022/2023" },
  // 500L
  { course:"CSC 501", title:"Advanced Software Engineering",         level:"500L", type:"Exam", semester:"1st", session:"2023/2024" },
  { course:"CSC 501", title:"Advanced Software Engineering",         level:"500L", type:"Test", semester:"1st", session:"2023/2024" },
  { course:"CSC 511", title:"Machine Learning",                      level:"500L", type:"Exam", semester:"2nd", session:"2023/2024" },
  { course:"CSC 511", title:"Machine Learning",                      level:"500L", type:"Test", semester:"2nd", session:"2023/2024" },
  { course:"CSC 502", title:"Information Security",                  level:"500L", type:"Exam", semester:"1st", session:"2022/2023" },
  { course:"CSC 512", title:"Distributed Systems",                   level:"500L", type:"Exam", semester:"2nd", session:"2022/2023" },
];

// ── Main ──────────────────────────────────────────────────────────────────────
async function main() {
  console.log("🔐  Logging in…");
  const loginRes = await fetch(`${API}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ identifier: "admin@uniben.edu.ng", password: "Admin@1234" }),
  });
  const { token, user } = await loginRes.json();
  if (!token) { console.error("Login failed"); process.exit(1); }
  console.log(`✅  Logged in as ${user.name}\n`);

  console.log("🗑   Removing old papers…");
  const existing = await fetch(`${API}/api/papers`, {
    headers: { Authorization: `Bearer ${token}` },
  }).then(r => r.json());
  let deleted = 0;
  for (const p of (existing || [])) {
    const r = await fetch(`${API}/api/papers/${p.id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (r.ok) deleted++;
  }
  console.log(`   Removed ${deleted} old paper(s)\n`);

  let ok = 0, fail = 0;
  for (const p of PAPERS) {
    const pdfBuf = await buildPDF(p);
    const fname  = `${p.course.replace(/ /g, "-")}-${p.type}-${p.session.replace("/", "-")}-${p.semester}Sem.pdf`;

    const form = new FormData();
    form.append("course",     p.course);
    form.append("title",      p.title);
    form.append("level",      p.level);
    form.append("type",       p.type);
    form.append("semester",   p.semester);
    form.append("session",    p.session);
    form.append("department", "Computer Science");
    form.append("file", new Blob([pdfBuf], { type: "application/pdf" }), fname);

    const res  = await fetch(`${API}/api/papers`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: form,
    });
    const data = await res.json();
    if (res.ok) {
      console.log(`  ✅  ${p.level} | ${p.course} ${p.type} (${p.session} ${p.semester} Sem)`);
      ok++;
    } else {
      console.log(`  ❌  ${p.level} | ${p.course} ${p.type} — ${data.error}`);
      fail++;
    }
  }

  console.log(`\n📊  Done: ${ok} uploaded, ${fail} failed.`);
}

main().catch(e => { console.error(e); process.exit(1); });
