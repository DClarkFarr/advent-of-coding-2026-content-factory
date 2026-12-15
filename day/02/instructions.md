<!-- source: https://adventofcode.com/2026/day/2 -->

## \--- Day 2: Fulminating Farmland ---

You ride the train to its first stop: a large farm surrounded by fields. The Elves explain that you're not actually here for anything the farm grows; apparently, this farm also collects _thunder_ from passing storms. This explains the surprisingly rumbly crates being loaded onto the train.

In an attempt to distance yourself from the noise, you take a walk and explore some of the farm. After a few minutes, you come across some Elves tinkering with an interesting-looking _robot_.

From a brief conversation, you learn that the robot's job is to follow a long series of colorful _waypoints_, automatically watering, fertilizing, and weeding as it travels. The Elves are trying to figure out _how far_ the robot's current program will take it.

The waypoints appear in a repeating pattern of six colors: _red_ (`r`), _orange_ (`o`), _yellow_ (`y`), _green_ (`g`), _blue_ (`b`), and _violet_ (`v`). The robot starts at a _red_ waypoint. So, the first few waypoints look like this:

```
roygbvroygbvroygbvroygbvroygbvroygbvroygbvroygbv...
```

The robot has a _program_ (your puzzle input) which tells it which color of waypoint to go to next. The robot always goes to the very next waypoint of the indicated color. So, if the robot were at a _red_ waypoint, an instruction of `o` would cause it to travel a distance of `1` (to the waypoint directly in front of it), while an instruction of `r` would cause it to travel a distance of `6` before it found the next _red_ waypoint.

For example, using `^` to mark the robot's current position, suppose the robot had a program of `obbvb`:

```
roygbvroygbvroygbvroygbvroygbvroygbvroygbvroygbv
^ initial robot position

roygbvroygbvroygbvroygbvroygbvroygbvroygbvroygbv
 ^ robot travels distance 1 to next orange waypoint

roygbvroygbvroygbvroygbvroygbvroygbvroygbvroygbv
    ^ robot travels distance 3 to next blue waypoint

roygbvroygbvroygbvroygbvroygbvroygbvroygbvroygbv
          ^ robot travels distance 6 to next blue waypoint

roygbvroygbvroygbvroygbvroygbvroygbvroygbvroygbv
           ^ robot travels distance 1 to next violet waypoint

roygbvroygbvroygbvroygbvroygbvroygbvroygbvroygbv
                ^ robot travels distance 5 to next blue waypoint
```

After these instructions, the robot has traveled a total distance of `_16_`.

Here are a few more examples:

*   A robot with program `roygbv` would travel a total distance of `_11_`.
*   A robot with program `vbgyor` would travel a total distance of `_30_`.
*   A robot with program `vvvvvv` would travel a total distance of `_35_`.

However, the robot's actual program is much longer. _Starting at a red waypoint, what distance would the program cause the robot to travel?_
