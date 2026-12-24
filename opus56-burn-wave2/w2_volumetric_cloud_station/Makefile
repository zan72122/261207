CXX=g++
B?=build
Z?=$(wildcard zones/*/*.cpp)
CXXFLAGS=-std=c++20 -O3 -march=native -ffast-math -fno-finite-math-only -Isrc -Wall -Wno-misleading-indentation -MMD -MP
CORE=$(wildcard src/*.cpp src/core/*.cpp src/render/*.cpp src/volume/*.cpp src/ring0/*.cpp)
OBJ=$(CORE:%.cpp=$(B)/%.o) $(Z:%.cpp=$(B)/%.o)
$(B)/station: $(OBJ)
	$(CXX) -o $@ $^ -lembree4 -lpng -lpthread
$(B)/%.o: %.cpp
	@mkdir -p $(dir $@)
	$(CXX) $(CXXFLAGS) -c $< -o $@
-include $(OBJ:.o=.d)
