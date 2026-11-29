import time
#dictionary of presets
presets = {
    "sweet_basil": {
        "soil_moisture_target": 0.5, # 50%
        "air_temp_target": 25, #25 DEGREES CELSIUS
        "soil_temp_target": 26, #26 DEGREES CELSIUS
        "light_level_target": 30000, #30000 LUX
    }
}

#step 1 prompt to select or create preset
def select_preset():
    print("Available presets:")
    for plant in presets:
        print(f"- {plant}")
    plant_name = (input("Enter the plant name: ")).strip().lower().replace(" ", "_")
    return plant_name

#just infinitely loop until broken making sure user selects a valid preset or creates a new one
while True:
    plant_name = select_preset()

    if plant_name in presets:
        print(f"Using preset for {plant_name}")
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
            create_preset = input("Leave program or pick another plant? (plant/leave): ").strip().lower()
            if create_preset == "leave":
                print("Exiting program.")
                exit()
            elif create_preset == "plant":
                print("Okay, let's pick another plant.\n")

SoilMoistureSensor = 0.2
# int(input(SoilMoistureSensor))

AirTempSensor = 0
# int(input(AirTempSensor))

SoilMoistureSensorTarget = 0.5
AirTempSensorTarget  = 20

def estimate_sprinkle_amount(input_data, target, context=None):
    return target - input_data

def sprinkle(input_data, target):
    # amount is the 10 ml
    # soil moisture should be considered for
    estimate = estimate_sprinkle_amount(input_data, target)
    print(f'sprinkle {estimate} ml')
    
    time.sleep(5)
    SoilMoistureSensor = 0.4
    
    
    # sprinkle_actuator[i].sprinkle

def estimate_heat_amount(input_data, target, context=None):
    return target - input_data

def heat(input_data, target):
    # step0: validate input data

    # step1: estimate the value to pass to actuators
    estimate = estimate_heat_amount(input_data, target)
    print('do something')

    # step2: pass this estimate to actuators

    
actions = {
    'sprinkle': lambda x, y: sprinkle(x, y),
    'heat': lambda x, y: heat(x, y)
}

def handleSoilMoisture(input_data, target):
    if (input_data < target):     
        actions['sprinkle'](input_data, target) 

    else:                                                   
        # think of a proper way to do, but it's not that
        # important for the first prototype cause it's just
        # early optimization we don't need for now
        actions['heat'](input_data, target)


handleSoilMoisture(SoilMoistureSensor, SoilMoistureSensorTarget)



# if (AirTempSensor > AirTempSensorTarget) {              
    #This disangages the AC / Lights

# }