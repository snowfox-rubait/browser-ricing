#!/usr/bin/env python3
"""
Benchmark for Link Hint DOM Scanning Overhead (Section 9 & 27)
Simulates DOM element traversal and hint allocation on documents with varying node counts.
"""
import time
import random

def simulate_dom_scan(element_count):
    start = time.perf_counter()
    # Simulate querySelectorAll + boundingClientRect filtering + hint assignment
    elements = [{"tag": "a", "visible": random.random() > 0.3} for _ in range(element_count)]
    visible = [el for el in elements if el["visible"]]
    
    # Generate labels
    chars = "asdfghjklqwertyuiopzxcvbnm"
    labels = []
    for i in range(len(visible)):
        label = chars[i % len(chars)] + chars[(i // len(chars)) % len(chars)]
        labels.append(label)
        
    duration_ms = (time.perf_counter() - start) * 1000
    return len(visible), duration_ms

print("DOM Link Hint Traversal Benchmark:")
for count in [500, 2000, 10000, 50000]:
    vis_count, ms = simulate_dom_scan(count)
    print(f"  DOM Nodes: {count:5} -> Visible: {vis_count:5} -> Compute Time: {ms:.3f} ms")
