import random
import time

#preset dictionary
presets = {
    "sweet_basil": {
        "soil_moisture_target": 0.5,   # 50%
        "air_temp_target": 25,         # 25 degrees Celsius
        "soil_temp_target": 26,        # 26 degrees Celsius
        "light_level_target": 30000,   # 30000 lux
    }
}

#step 1: prompt or select preset
def select_preset():
    print("Available presets:")
    for plant in presets:
        print(f"- {plant}")
    plant_name = input("Enter the plant name: ").strip().lower().replace(" ", "_")
    return plant_name

#just infinitely loop until broken making sure user selects a valid preset or creates a new one
while True:
    plant_name = select_preset()

    if plant_name in presets:
        print(f"Using preset for {plant_name}\n")
        break
#herre if it isnt in presets we ask to either create a new one or leave the program
    create_preset = input(f"No preset found for '{plant_name}'. Create a custom preset? (y/n): ").strip().lower()
    if create_preset == "y":
        print("Creating a custom preset. Please provide the following parameters:")
        presets[plant_name] = {
            "soil_moisture_target": float(input("Soil moisture target (%): ")) / 100,
            "air_temp_target": float(input("Air temp target (°C): ")),
            "soil_temp_target": float(input("Soil temp target (°C): ")),
            "light_level_target": int(input("Light level target (lux): ")),
        }
        print(f"\n'{plant_name}' added! Please select a preset below:\n")
    elif create_preset == "n":
        next_step = input("Leave program or pick another plant? (plant/leave): ").strip().lower()
        if next_step == "leave":
            print("Exiting program.")
            exit()
        elif next_step == "plant":
            print("Okay, let's pick another plant.\n")

#random test values for the sensors, we replace with actual sensor readings in the future
random_soil_moisture = random.uniform(0, 1)#0 to 100% in decimal
random_air_temp = random.uniform(0, 50)#degrees celsius
random_soil_temp = random.uniform(0, 50)#degrees celsius
random_light_level = random.uniform(0, 50000)#lux its at 50000 cause gemini says that the max an artificial sun in a greenhouse type environment can output you can change it if you wanna

#tolerances and actual water capacity of pot
ml_per_full_saturation = 500 #change depending on maximum water capacity of pot this is just a placeholder rn
moisture_tolerance = 0.03 #if below 0.03 or 3% then no need to change. this is just to avoid wear on actual parts when we implement into irl environment

#water pump controller
def estimate_pump_amount(input_data, target, context=None):
    deficit = target - input_data

    if deficit <= moisture_tolerance:
        return 0.0

    #convert decimal to ml based off water capacity of pot
    water_ml = deficit * ml_per_full_saturation
    return round(water_ml, 1)

def pumping(input_data, target):
    estimate = estimate_pump_amount(input_data, target)

    if estimate <= 0:
        print("Soil moisture is balanced. Pump stays off.")
        return input_data

    print(f"Pumping {estimate} mL of water...")
    time.sleep(2)
    print("Watering complete.")
    return target

print(f"--- RANDOM ENVIRONMENT TEST VALUES ---")
print(f"Soil Moisture: {random_soil_moisture * 100:.1f}%")
print(f"Air Temperature: {random_air_temp:.1f}°C")
print(f"Soil Temperature: {random_soil_temp:.1f}°C")
print(f"Light Level: {random_light_level:.0f} lux")

#finally running with selected preset values
target_values = presets[plant_name]

print(f"--- {plant_name.upper().replace('_', ' ')} SIMULATION ---")

print(f"Soil Moisture: {random_soil_moisture * 100:.1f}% (Target: {target_values['soil_moisture_target'] * 100:.1f}%)")
random_soil_moisture = pumping(random_soil_moisture, target_values["soil_moisture_target"])
print(f"Updated Soil Moisture: {random_soil_moisture * 100:.1f}%\n")

air_diff = target_values["air_temp_target"] - random_air_temp
print(f"Air Temp: {random_air_temp:.1f}°C (Target: {target_values['air_temp_target']}°C | Offset: {air_diff:+.1f}°C)")

soil_diff = target_values["soil_temp_target"] - random_soil_temp
print(f"Soil Temp: {random_soil_temp:.1f}°C (Target: {target_values['soil_temp_target']}°C | Offset: {soil_diff:+.1f}°C)")

light_diff = target_values["light_level_target"] - random_light_level
print(f"Light Level: {random_light_level:.0f} lux (Target: {target_values['light_level_target']} lux | Offset: {light_diff:+.0f} lux)")

#developed by noriel until here-----------------------------------------------------------

#paul down here--------------------------------------------------

# SoilMoistureSensor = 0.2
# # int(input(SoilMoistureSensor))

# AirTempSensor = 0
# # int(input(AirTempSensor))

# def estimate_sprinkle_amount(input_data, target, context=None):
#     return target - input_data

# def sprinkle(input_data, target):
#     # amount is the 10 ml
#     # soil moisture should be considered for
#     estimate = estimate_sprinkle_amount(input_data, target)
#     print(f'sprinkle {estimate} ml')
    
#     time.sleep(5)
#     SoilMoistureSensor = 0.4
    
    
#     # sprinkle_actuator[i].sprinkle

# def estimate_heat_amount(input_data, target, context=None):
#     return target - input_data

# def heat(input_data, target):
#     # step0: validate input data

#     # step1: estimate the value to pass to actuators
#     estimate = estimate_heat_amount(input_data, target)
#     print('do something')

#     # step2: pass this estimate to actuators

    
# actions = {
#     'sprinkle': lambda x, y: sprinkle(x, y),
#     'heat': lambda x, y: heat(x, y)
# }

# def handleSoilMoisture(input_data, target):
#     if (input_data < target):     
#         actions['sprinkle'](input_data, target) 

#     else:                                                   
#         # think of a proper way to do, but it's not that
#         # important for the first prototype cause it's just
#         # early optimization we don't need for now
#         actions['heat'](input_data, target)


# handleSoilMoisture(SoilMoistureSensor, SoilMoistureSensorTarget)



# if (AirTempSensor > AirTempSensorTarget) {              
#     This disangages the AC / Lights

# }