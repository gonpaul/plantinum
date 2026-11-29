import time

#dictionaries of test presets
sweet_basil = {
    "soil_moisture_target": 0.5, # 50%
    "air_temp_target": 25, #25 DEGREES CELSIUS
    "soil_temp_target": 26, #26 DEGREES CELSIUS
    "light_level_target": 30000, #30000 LUX
}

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

def estimate_heat_amount(input_data, target, context):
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